import mongoose, {isValidObjectId} from "mongoose"
import {Playlist} from "../models/playlist.model.js"
import {ApiError} from "../utils/ApiError.js"
import {ApiResponse} from "../utils/ApiResponse.js"
import { Video } from "../models/video.model.js"
import {asyncHandler} from "../utils/asyncHandler.js"


const createPlaylist = asyncHandler(async (req, res) => {
    //get name, description from req.body
    //validate that
    //get the user from the req
    //add to playlist
    const {name, description} = req.body

    if(!(name || description)){
        throw new ApiError(400, "name and description both fields are required")
    }

    const playlist = await Playlist.create({
        name: name,
        description: description,
        videos:[videoId],
        user: req.body?.id
    })

    if(!playlist){
        throw new ApiError(400, "Failed to create playlist throw new ApiError")
    }

    return res
        .status(200)
        .json(new ApiResponse(
            200,
            playlist,
            "Playlist created Successfully"
        ))

    
})

const getUserPlaylists = asyncHandler(async (req, res) => {
    //get user id
    //validate user id
    //fetch playlists from the user
    //send res
    const {userId} = req.params

    if(!isValidObjectId(userId)){
        throw new ApiError(400, "Invalid user Id")
    }
    const playlist = await Playlist.find({owner: userId})

    if(!(playlist || playlist.length === 0)){
        return res.status(200).json(
            new ApiResponse(200, {}, "User has no playlist")
        )
    }
    return res
    .status(200)
    .json(
        new ApiResponse(200, playlist, "User playlist fetched successfully")
    )
    
})

const getPlaylistById = asyncHandler(async (req, res) => {
    //take playlistID from req.params
    //validate it
    //from db findById from Playlist
    //validate and return res
    const {playlistId} = req.params

    if(!isValidObjectId(playlistId)){
        throw new ApiError(400, "Invalid playlist Id")
    }
    const playlist = await Playlist.findById(playlistId)

    if(!(playlist)){
        throw new ApiError(404, "playlist not found")
    }
    return res
    .status(200)
    .json(new ApiResponse(200, playlist, "playlist fetched successfully"))
    
})

const addVideoToPlaylist = asyncHandler(async (req, res) => {
    //take video and playlist id
    //validate both ids
    //from videos db find vido
    //verify video
    //add new video Playlist
    // return res
    const {playlistId, videoId} = req.params
    if(!(isValidObjectId(playlistId) || isValidObjectId(videoId))){
        throw new ApiError(400, "Invalid Id")
    }
    const video = await Video.findById(videoId)
    if(!video){
        throw new ApiError(404, "Video not found")
    }
    const playlist = await Playlist.findByIdAndUpdate(
        playlistId,
        {
            $push:{
                videos: [videoId],
            },
        },
        {new: true}
    )
    if(!playlist){
        throw new ApiError(404, "playlist not found")
    }

    return res
    .status(200)
    .json(new ApiResponse(200, playlist, "playlist updated successfully"))

})

const removeVideoFromPlaylist = asyncHandler(async (req, res) => {
    //take playlistId, videoId from req.params
    //validate
    //find video in the playlist db
    //delete and return response
    const {playlistId, videoId} = req.params
    if(!(playlistId || videoId)){
        throw new ApiError(400, "Invalid Id")
    }
    const playlist = await Playlist.findById(playlistId)
    if(!playlist){
        throw new ApiError(404, "Playlist not found")
    }
    const videoIndex = await Playlist.videos.indexOf(videoId)

    if(videoIndex == -1){
        throw new ApiError(404, "Video not found")
    }

    const updatedPlaylist = await playlist.video.splice(videoIndex, 1)

    if(!updatedPlaylist){
        throw new ApiError(400, "Error while removing video from playlist")
    }

    await playlist.save();

    return res
    .status(200)
    .json(new ApiResponse(200, {}, "video deleted successfully"))

})

const deletePlaylist = asyncHandler(async (req, res) => {
    //take playlistID from req.params
    //validate id
    //then find Playlist and delete
    //return res
    const {playlistId} = req.params

    if(!isValidObjectId(playlistId)){
        throw new ApiError(400, "Invalis Id")
    }
    const playlist = await Playlist.findByIdAndDelete(playlistId)

    if(!playlist){
        throw new ApiError(404, "Error while deleting the playlist")
    }
    return res
    .status(200)
    .json(new ApiResponse(200, {}, "Playlist deleted successfully"))
})

const updatePlaylist = asyncHandler(async (req, res) => {
    //take playlistId from req.params
    //take data to update 
    //validata 
    //update Playlist db
    //return res
    const {playlistId} = req.params
    const {name, description} = req.body

    if(!(name || description)){
        throw new ApiError(400, "All fields are required")
    }
    if(!isValidObjectId(playlistId)){
        throw new ApiError(400, "Invalid playlist id")
    }

    const playlist = await Playlist.findByIdAndUpdate(
        playlistId,
        {
            $set:{
                name: name,
                description: description,
            },
        },
        {new: true}
    )
    if(!playlist){
        throw new ApiError(404, "playlist not found")
    }
    return res
    .status(200)
    .json(new ApiResponse(200, playlist, "playlist updated successfully"))
    
})

export {
    createPlaylist,
    getUserPlaylists,
    getPlaylistById,
    addVideoToPlaylist,
    removeVideoFromPlaylist,
    deletePlaylist,
    updatePlaylist
}
