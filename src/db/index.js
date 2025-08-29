import mongoose from 'mongoose'
import dotenv from 'dotenv'
import {DB_NAME} from '../constants.js'

dotenv.config()

const connectDB = async () => {
    try{
        const connectionInstance = await mongoose.connect(`${process.env.MONGODB_URI}/${DB_NAME}`)
        console.log(`\n MongoDB connected !! DB HOST: ${connectionInstance.connection.host}`)
    }catch(error){
        console.log("MONGODB connection failed",error)
        process.exit(1)
    }
}

export default connectDB















//this is a ife function in which the function will be 
//executed just after the fuction definition ()()

// ( async () => {
//     try{
//        await mongoose.connect(`${process.env.MONGODB_URI}/${DB_NAME}`)
       
//     }catch(error){
//         console.log(error)
//         throw err
//     }
//     await mongoose.connect(process.env.MONGODB_URI)
// })()