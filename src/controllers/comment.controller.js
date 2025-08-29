import mongoose, { isValidObjectId } from "mongoose"
import {Comment} from "../models/comment.model.js"
import {ApiError} from "../utils/ApiError.js"
import {ApiResponse} from "../utils/ApiResponse.js"
import {asyncHandler} from "../utils/asyncHandler.js"

const getVideoComments = asyncHandler(async (req, res) => {
    //take videoId from req.params
    //take queries from req.query
    //check video exists in db or not
    //define mongodb aggregation pipeline
    //use them in function called with
    // modelName.aggregatePaginate(pipelineDefineAbove, {page, limit})
    // options = {page,limit}

    const {videoId} = req.params
    const {page = 1, limit = 10} = req.query

    if(!isValidObjectId(videoId)){
        throw new ApiError(400, "Invalid video id")
    }
    const isVideoExists = await Video.findById(videoId)

    if(!isVideoExists){
        throw new ApiError(404, "Video not found")
    }

    const options = {
        page,
        limit
    }
    const aggregationPipelin = Comment.aggregate([
        {
      $match: {
        video: new mongoose.Types.ObjectId(videoId),
      },
    },
    {
      $sort: {
        createdAt: -1,
      },
    },
    ])
    const result = await Comment.aggregatePaginate(aggregationPipelin, options)

    if(results.totalDocs === 0){
        return res
        .status(200)
        .json(new ApiResponse(200, {}, "Video has no comments"))
    }
    return res
    .status(200)
    .json(new ApiResponse(200, results, "comments fetched successfully"));
})

const addComment = asyncHandler(async (req, res) => {
    //take comment content from req.body
    //take videoId on which to comment from req.paramss
    //find video using videoId
    //validate video 
    //create comment 
    //validate and return response

    const {videoId} = req.params
    const {content} = req.body
    const userId = req.user._id

    if(!videoId || !content){
        throw new ApiError(400, "All fields are required")
    }
    if(!isValidObjectId(videoId) || !isValidObjectId(userId)){
        throw new ApiError(400, "All fields are required")
    }
    const video = await Video.findById(videoId)
    if(!video){
        throw new ApiError(404, "Video not found")
    }
     
    const comment = await Comment.create({
        content: content,
        video: videoId,
        owner: userId
    })
    if(!comment){
        throw new ApiError(400, "Error while uploading comment")
    }
    return res
    .status(200)
    .json(new AudioParam(200, comment, "comment created successfully"))
})

const updateComment = asyncHandler(async (req, res) => {
    //take commentid from req.params
    //take updated comment from req.body
    //validate comment id 
    //update comment and return res
    
    const {commentId} = req.params
    const {content} = req.body

    if(!commentId || !content){
        throw new ApiError(400, "All fields are required")
    }
    if(!isValidObjectId(commentId)){
        throw new ApiError(400, "Invalid comment id")
    }
    const comment = await Comment.findByIdAndUpdate(
        commentId,
        {
            $set:{
                content
            },
        },
        {new: true}
    )
    if(!comment){
        throw new ApiError(404, "comment not found")
    }
    return res
    .status(200)
    .json(new ApiResponse(200, comment, "comment updated successfully"))
})

const deleteComment = asyncHandler(async (req, res) => {
    //take comment id from req.params
    //validate it
    //find and delete comment
    //return res

    const {commentId} = req.params
    if(!isValidObjectId(commentId)){
        throw new ApiError(400, "Invalid comment id")
    }
    const comment = await Comment.findByIdAndUpdate(commentId)

    if(!comment){
        throw new ApiError(400, "comment not found")
    }
    return res
    .status(200)
    .json(new ApiResponse(200, {}, "comment deleted successfully"))
})

export {
    getVideoComments, 
    addComment, 
    updateComment,
     deleteComment
    }
