import jwt from 'jsonwebtoken'
import bcrypt from 'bcrypt'
import UserModel from '../models/User.model.js'
import { generateAccessToken, genreateRefreshToken } from '../utils/generateToken.js'

export const registerUser = async(req, res) => {
    try {
        const { username, email, password, mobile, role } = req.body

        if(!username || !email || !password || !mobile || !role){
            return res.status(400).json({
                message: "All fields are required"
            })
        }

        const isAlreadyExists = await UserModel.findOne({ email })

        if(isAlreadyExists){
            return res.status(409).json({
                message: "User already exists"
            })
        }

        const hashedPassword = bcrypt.hashSync(password, 10)

        const user = await UserModel.create({
            username,
            email,
            password: hashedPassword,
            mobile,
            role
        })

        const accessToken = generateAccessToken(user._id)
        const refreshToken = genreateRefreshToken(user._id)

        user.refreshToken = refreshToken;
        await user.save()

        res.cookie('accessToken', accessToken, {
            httpOnly: true,
            secure: true,
            sameSite: 'lax',
            maxAge: 15 * 60 * 1000
        })

        res.cookie('refreshToken', refreshToken, {
            httpOnly: true,
            secure: true,
            sameSite: 'lax',
            maxAge: 7 * 24 * 60 * 60 * 1000
        })

        return res.status(201).json({
            message: "User registered successfully",
            user: {
                id: user._id,
                username: user.username,
                email: user.email,
                role: user.role
            }
        })
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            message: "Internal server error",
            error: error.message
        })
    }
}

export const loginUser = async(req, res, next) => {
    try {
        const { email, password } = req.body

        if(!email || !password){
            return res.status(400).json({
                message: "All fields are required"
            })
        }

        const user = await UserModel.findOne({ email })

        if(!user){
            return res.status(404).json({
                message: "User not found"
            })
        }

        const isPasswordValid = bcrypt.compareSync(password, user.password)

        if(!isPasswordValid){
            return res.status(401).json({
                message: "Invalid credentials"
            })
        }

        const accessToken = generateAccessToken(user._id)
        const refreshToken = genreateRefreshToken(user._id)

        user.refreshToken = refreshToken
        await user.save()

        res.cookie('accessToken', accessToken, {
            httpOnly: true,
            secure: true,
            sameSite: 'lax',
            maxAge: 15 * 60 * 1000
        })

        res.cookie('refreshToken', refreshToken, {
            httpOnly: true,
            secure: true,
            sameSite: 'lax',
            maxAge: 7 * 24 * 60 * 60 * 1000
        })

        return res.status(200).json({
            message: "User logged in successfully",
            user: {
                id: user._id,
                email: user.email,
                username: user.username
            }
        })
    } catch (error) {
        return res.status(500).json({
            message: "Internal server error",
            error: error.message
        })
    }
}