import mongoose, {isValidObjectId} from "mongoose"
import {User} from "../models/user.model.js"
import { Subscription } from "../models/subscription.model.js"
import {ApiError} from "../utils/ApiError.js"
import {ApiResponse} from "../utils/ApiResponse.js"
import {asyncHandler} from "../utils/asyncHandler.js"



const toggleSubscription = asyncHandler(async (req, res) => {
    //take channel id from req.params
    //and take user id from req.user._id
    //validate it
    //make a call to subscription database to find if document 
    //provided userId and channel exists

    const {channelId} = req.params
    const userId = req.user._id

    if(!isValidObjectId(channelId)){
        throw new ApiError(400, "Invalid id")
    }
    const channelExists = await User.findById(channelId)
    if(!channelExists){
        throw new ApiError(404, "channel not found")
    }
    const subscription = await Subscription.findOne({
        subscriber: userId,
        channel: channelId
    })
    if(!subscription){
        const createSubscription = await Subscription.create({
            subscriber: userId,
            channel: channelId
        })
        if(!createSubscription){
            throw new ApiError(404, "Error while subscribing")
        }
        return res
        .status(200)
        .json(new ApiResponse(200, createSubscription, "Channel subscribed successfully"))
    }else{
        const deleteSubscription = await Subscription.deleteOne({
            subscriber: userId,
            channel: channelId
        })
        if(!deleteSubscription){
            throw new ApiError(404, "Error while unsubscribing")
        }
        return res
        .status(200)
        .json(new ApiResponse(200, {}, "Channel unsubscribed successfully"))
    }
})

// controller to return subscriber list of a channel
const getUserChannelSubscribers = asyncHandler(async (req, res) => {
    //take channelId from req.params
    //validate verify if user exists with that id or not
    //in db in channel find all documents with same channel id
    //use aggregation pipeline ans return res
    
    const {channelId} = req.params
    if(!isValidObjectId(channelId)){
        throw new ApiError(400, "Invalid channel id");
    }
    const subscribers = await Subscription.aggregate([
       
    {
        $match:{
            channel: new mongoose.Types.ObjectId(channelId)
        },
    },
    {
        $lookup: {
            from: "users",
            localField: "subscriber",
            foreignField: "_id",
            as: "subscriberInfo",
            pipeline:[
                {
                    $project:{
                        fullname: 1,
                        username: 1,
                        avatar: 1,
                    },
                },
            ],
        },
    },
    {
        $addFields: {
            subscriberInfo: {
                $first: "$subscriberInfo",
            },
        },
    },
        
    ])

    if(subscribers.length === 0){
        return res
        .status(200)
        .json(new ApiResponse(200, {}, "channel has no subscriber"))
    }
    return res
    .status(200)
    .json(new ApiResponse(200, subscribers, "channel subscribers fetched successfully"))
})

// controller to return channel list to which user has subscribed
const getSubscribedChannels = asyncHandler(async (req, res) => {
    //take subscriId from req.params
    //verify if user with that id exists
    //collect all document in subscriber field
    //as subscription is a document that contains all the document
    //it depends on our specific use case to find the subscribers or channels by us
    //use db aggregation pipeline
    //return res
    const { subscriberId } = req.params
    if(!isValidObjectId(subscriberId)){
        throw new ApiError(400, "Invalid subscriber id")
    }
    const userExists = await User.findById(subscriberId)
    if(!userExists){
        throw new ApiError(404, "User not found")
    }
    const channels = await Subscription.aggregate([
        {
            $match: {
                subscriber: new mongoose.Types.ObjectId(subscriberId)
            },
        },
        {
            $lookup: {
                from: "users",
                localField: "channel",
                foreignField: "_id",
                as: "channelInfo",
                pipeline: [
                    {
                        $project: {
                            fullname: 1,
                            username: 1, 
                            avatar: 1
                        },
                    },
                ],
            },
        },
        {
            $addFields: {
                channelInfo: {
                    $first: "$channelInfo",
                },
            },
        },
    ]);
    if((channels.length === 0)){
        return res
        .status(200)
        .json(new ApiResponse(200, {}, "user has not subscribed to any channel"))
    }

    return res
    .status(200)
    .json(new ApiResponse(200, channels, "channels subscribed by user fetched successfully"))
})

export {
    toggleSubscription,
    getUserChannelSubscribers,
    getSubscribedChannels
}