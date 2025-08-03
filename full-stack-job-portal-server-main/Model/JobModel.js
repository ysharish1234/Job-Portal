const mongoose = require("mongoose");
const { JOB_STATUS, JOB_TYPE } = require("../Utils/JobConstants");

// const ApplicationModel = require("../Model/ApplicationModel");

const JobSchema = new mongoose.Schema(
    {
        company: {
            type: String,
            required: [true, "A Company name is required"],
            trim: true,
            minLength: [5, "Company name is too short"],
            maxLength: [100, "Company name is too long"],
        },
        position: {
            type: String,
            required: [true, "Job must have a Position"],
            trim: true,
            minLength: [5, "Position name is too short"],
            maxLength: [200, "Position name is too long"],
        },
        jobStatus: {
            type: String,
            enum: Object.values(JOB_STATUS),
            default: JOB_STATUS.PENDING,
        },
        jobType: {
            type: String,
            enum: Object.values(JOB_TYPE),
            default: JOB_TYPE.FULL_TIME,
        },
        jobLocation: {
            type: String,
            required: [true, "Job must have a location"],
        },
        createdBy: {
            type: mongoose.Types.ObjectId,
            ref: "User",
        },
        jobVacancy: {
            type: String,
            required: [true, "Job Vacancy is required"],
            trim: true,
        },
        jobSalary: {
            type: String,
            required: [true, "Job Salary is required"],
            trim: true,
        },
        jobDeadline: {
            type: String,
            required: [true, "Job Deadline is required"],
            trim: true,
        },
        jobDescription: {
            type: String,
            required: [true, "Job Description is required"],
            trim: true,
        },
        jobSkills: {
            type: [],
            required: [true, "Job Skills is required"],
        },
        jobFacilities: {
            type: [],
            required: [true, "Job facilities is required"],
        },
        jobContact: {
            type: String,
            required: [true, "Job contact is required"],
            trim: true,
        },
        // Payment-related fields
        paymentStatus: {
            type: String,
            enum: ["pending", "paid", "failed"],
            default: "pending",
        },
        paymentTransactionHash: {
            type: String,
        },
        paymentAmount: {
            type: String,
        },
        paymentDate: {
            type: Date,
        },
        // Budget/Salary range for Web3 integration
        budget: {
            min: {
                type: String,
            },
            max: {
                type: String,
            },
            currency: {
                type: String,
                default: "USD",
            },
        },
    },
    { timestamps: true } // to keep track
);

// JobSchema.pre("remove", async function (next) {
//     try {
//         // 'this' refers to the job being removed
//         await ApplicationModel.deleteMany({ jobId: this._id });
//         next();
//     } catch (error) {
//         next(error);
//     }
// });

const JobModel = mongoose.model("Job", JobSchema);
module.exports = JobModel;
