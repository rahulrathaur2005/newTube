import mongoose, {isValidObjectId} from "mongoose"
import {Like} from "../models/like.model.js"
import {ApiError} from "../utils/ApiError.js"
import {ApiResponse} from "../utils/ApiResponse.js"
import {asyncHandler} from "../utils/asyncHandler.js"

const toggleVideoLike = asyncHandler(async (req, res) => {
    //take videoId as req.params
    //find video using videoId
    //validate
    // Now, find in likes database if there is already like exists on that specific video with that user
    // if exists then remove it
    // if not then create a new like document with videoId and user
    // then response
    const {videoId} = req.params
    const userId = req.user._id

    if(!isValidObjectId(videoId)){
        throw new ApiError(400, "Invalid object id")
    }
    const video = await Video.findById(videoId)

    if(!video){
        throw new ApiError(404, "video not found")
    }
    const likeExists = await Like.findOne({
        video: videoId,
        likedBy: userId
    })
    
    if(!likeExists){
        const likingVideo = await Like.create({
            video: videoId,
            likedBy: userId
        })
        if(!likingVideo){
            throw new ApiError(400, "Error while liking a video")
        }
        return res
        .status(200)
        .json(new ApiResponse(200, likingVideo, "video liked successfully"))
    }else{
        const deleteLike = await likeExists.deleteOne()
        if(!deleteLike){
            throw new ApiError(404, "Error while detecting like")
        }
        return res
        .status(200)
        .json(new ApiResponse(200, {}, "Video liked remove successfully"))
    }
    
})

const toggleCommentLike = asyncHandler(async (req, res) => {
    //take comment id from req.params
    //validate it if exists or not
    //check if like exists or not on that comment
    //if exists unlike the comment and if not like it
    //return res

    const {commentId} = req.params
    const userId = req.user._id

    if(!isValidObjectId(commentId)){
        throw new ApiError(400, "Invalid comment id")
    }
    const commentExists = await Comment.findById(commentId)

    if(!commentExists){
        throw new ApiError(404, "comment not found")
    }
    const likeExistsOnComment = await Like.findOne({
        comment: commentId,
        likedBy: userId
    })
    if(!likeExistsOnComment){
        const likingComment = await Like.create({
            comment: commentId,
            likedBy: userId
        })
        if(!likingComment){
            throw new ApiError(400, "Error while liking comment")
        }
        return res
        .status(200)
        .json(new ApiResponse(200, likingComment, "comment liked successfully"))
    }else{
        const unlikeComment = await likeExistsOnComment.deleteOne()
        if(!unlikeComment){
            throw new ApiError(400, "Error while unliking comment")
        }
        return res
        .status(200)
        .json(new ApiResponse(200, {}, "Comment unliked successfully"))
    }

})

const toggleTweetLike = asyncHandler(async (req, res) => {
    //take tweet id from req.params
    //validate it if exists or not
    //check if like exists or not on that tweet
    //if exists unlike the tweet and if not like it
    //return res
    const {tweetId} = req.params
    const userId = req.user._id

    if(!isValidObjectId(tweetId)){
        throw new ApiError(400, "Invalid tweet id")
    }
    const tweetExists = await Tweet.findById(tweetId)

    if(!tweetExists){
        throw new ApiError(404, "tweet not found")
    }
    const likeExistsOnTweet = await Like.findOne({
        tweet: tweetId,
        likedBy: userId
    })
    if(!likeExistsOnTweet){
        const likingTweet = await Like.create({
            tweet: tweetId,
            likedBy: userId
        })
        if(!likingTweet){
            throw new ApiError(400, "Error while liking a tweet")
        }
        return res
        .status(200)
        .json(new ApiResponse(200, likingTweet, "tweet liked successfully"))
    }else{
        const unlikeTweet = await likeExistsOnTweet.deleteOne()
        if(!unlikeTweet){
            throw new ApiError(400, "Error while unliking tweet")
        }
        return res
        .status(200)
        .json(new ApiResponse(400, "Tweet unliked successfully"))
    }
})

const getLikedVideos = asyncHandler(async (req, res) => {
    //store userId in a variable
    //apply mongodb aggregation pipeline
    //validate it
    //return res

    const userId = req.user._id
    const likedVideos = await Like.aggregate([
        {
      $match: {
        likedBy: new mongoose.Types.ObjectId(userId),
        video: {
          $exists: true,
        },
      },
    },
    {
      $lookup: {
        from: "videos",
        localField: "video",
        foreignField: "_id",
        as: "videoDetails",
      },
    },
    {
      $addFields: {
        videoDetails: {
          $first: "$videoDetails",
        },
      },
    },
    ])

    if(likedVideos.length === 0){
        return res
        .status(200)
        .json(new ApiResponse(200, {}, "User has not liked any video"))
    }
    return res
    .status(200)
    .json(
        new ApiResponse(200, likedVideos, "liked videos fetched successfully")
    )
})

export {
    toggleCommentLike,
    toggleTweetLike,
    toggleVideoLike,
    getLikedVideos
}