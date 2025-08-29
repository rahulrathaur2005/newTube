import mongoose from "mongoose"
import {Video} from "../models/video.model.js"
import {Subscription} from "../models/subscription.model.js"
import {Like} from "../models/like.model.js"
import {ApiError} from "../utils/ApiError.js"
import {ApiResponse} from "../utils/ApiResponse.js"
import {asyncHandler} from "../utils/asyncHandler.js"

const getChannelStats = asyncHandler(async (req, res) => {
    //take userId as only user can access this board
    //use userId to findOut totalViews and subscriberCount

    const userId = req.user._id

    const totalVideoAndViews = await Video.aggregate([
     {
        $match:{
            owner: new mongoose.Types.ObjectId(userId)
        },
     },
    {
        $group:{
            _id: "$owner",
            totalViews: {
                $sum: "$views"
            },
            totalViews: {
                $sum: 1,
            },
        },
    },
    ])
    const subscriberCount = await Subscription.aggregate([
        {
            $match:{
                channel: new mongoose.Types.ObjectId(userId)
            },
        },
        {
            $group:{
                _id: "$channel",
                totalSubscribers: {
                    $sum: 1,
                },
            },
        },
    ])
    const channelStats = {
        totalVideoAndViews,
        subscriberCount
    }
    if(totalVideoAndViews.length === 0){
        return res
        .status(200)
        .json(new ApiResponse(200, {}, "No content on this channel"))
    }
    return res
    .status(200)
    .json(new ApiResponse(200, channelStats, "Channel stats fetched successfully"))
})

const getChannelVideos = asyncHandler(async (req, res) => {
    //store userId in the variable
    //use $match operator in Video model to match all user video
    //use $project operator to get only selected information
    //return res

    const userId = req.user._id

    const videos = await Video.aggregate([
      {
        $match: {
            owner: new mongoose.Types.ObjectId(userId)
        },
      },
    ])
    if(videos.length === 0){
        return res
        .status(200)
        .json(new ApiResponse(200, {}, "user has not uploaded any video"))
    }
    return res
    .status(200)
    .json(new ApiResponse(200, videos, "channel videos fetched successfully"))
})


export {
    getChannelStats, 
    getChannelVideos
    }