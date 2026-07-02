import mongoose from "mongoose";

const labSchema = new mongoose.Schema({
    title: {
        type: String,   
        required: true,
    },
    description: {     
        type: String,
        required: true,
    },
    id: {
        type: String,      
        required: true
    },
    image: {
        labImageUrl: {
            type: String,
            default:""
        },
        labImagePublicId: {
            type: String,
            default:""
        }
    },
    grade: {       
        type: String,
        required: true,
        enum: ["A", "B", "C"],
        default: "A"
    },  
}, { timestamps: true });

export const Lab = mongoose.model('Lab', labSchema);