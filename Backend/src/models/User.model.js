import mongoose from 'mongoose'

const UserSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true
    },
    password: {
        type: String,
        required: true
    },
    mobile: {
        type: String,
        required: true,
    },
    role: {
        type: String,
        enum: ['user', 'seller'],
        default: 'user'
    },
    refreshToken: {
        type: String
    }
}, { timestamps: true })

const UserModel = mongoose.model("users", UserSchema)

export default UserModel