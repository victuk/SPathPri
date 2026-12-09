import { NextFunction, Response } from 'express';
import { CustomRequest } from '../middleware/authenticatedUsersOnly';
import { AssessmentCollection } from '../models/studentsAssessment';
import { studentsCollection } from '../models/students';
import { staffsCollection } from '../models/staffs';
import { subjectCollection } from '../models/subjectCollection';
import { resultCollection } from '../models/resultModel';
import { affectiveAssessmentCollection } from '../models/affectiveAssessment';
import Joi from 'joi';
import { getSchoolId } from '../utils/schoolIdUtil';
import { adminAffectiveAssessmentCollection } from '../models/adminAffectiveAssessment';
import { isObjectIdOrHexString } from 'mongoose';
import { studentTeacherAffectiveAssessmentCollection } from '../models/studentTeacherAffectiveAssessment';
import { classTeacherAffectiveAssessmentCollection } from '../models/classTeacherAffectiveAssessment';

export const assessments = async (req: CustomRequest, res: Response, next: NextFunction) => {
    try {

        const { subjectId, classId, year, studentId } = req.body;

        const query: any = {};

        if(subjectId) query.subjectId = subjectId;
        if(classId) query.subjectId = classId;
        if(classId) query.year = year;
        if(studentId) query.year = studentId;

        let userDetails: any;

        if(req.userDetails?.role == "student") {
            userDetails = await studentsCollection.findById(req.userDetails.userId);
        } else {
            userDetails = await staffsCollection.findById(req.userDetails?.userId);
        }

        query.schoolId = userDetails.schoolId;

        const assessment = await AssessmentCollection.find(query);

        res.send({
            result: assessment,
            message: "Assessment fetched successfully"
        });

    } catch (error) {
        next(error);
    }
}

export const assessment = async (req: CustomRequest, res: Response, next: NextFunction) => {
    try {

        const assessment = await AssessmentCollection.findById(req.params.id);

        res.send({
            result: assessment
        });

    } catch (error) {
        next(error);
    }
}

export const createAssessment = async (req: CustomRequest, res: Response, next: NextFunction) => {
    try {

        if(!req.body.testOne) req.body.testOne = 0;
        if(!req.body.testTwo) req.body.testTwo = 0;
        if(!req.body.testThree) req.body.testThree = 0;
        
        const {
            assessmentId,
            studentId,
            teacherId,
            subjectId,
            classId,
            year,
            testOne,
            testTwo,
            testThree,
            exam
        } = req.body;


        let createdAssessment: any;

        if (req.userDetails?.role == "teacher") {

            createdAssessment = await AssessmentCollection.create({
                testOne, testTwo, testThree, exam
            });
        } else {
            createdAssessment = await AssessmentCollection.create({
                assessmentId,
                studentId,
                teacherId,
                subjectId,
                classId,
                year,
                testOne,
                testTwo,
                testThree,
                exam
            });
        }

        res.send({
            message: "Assessment record created",
            result: createdAssessment
        });

    } catch (error) {
        next(error);
    }
}

export const updateAssessment = async (req: CustomRequest, res: Response, next: NextFunction) => {
    try {

        if(!req.body.testOne) req.body.testOne = 0;
        if(!req.body.testTwo) req.body.testTwo = 0;
        if(!req.body.testThree) req.body.testThree = 0;

        const {
            assessmentId,
            studentId,
            teacherId,
            subjectId,
            classId,
            year,
            testOne,
            testTwo,
            testThree,
            exam
        } = req.body;


        let updatedAssessment: any;

        if (req.userDetails?.role == "teacher") {

            updatedAssessment = await AssessmentCollection.findByIdAndUpdate(assessmentId, {
                testOne, testTwo, testThree, exam
            }, { new: true });
        } else {
            updatedAssessment = await AssessmentCollection.findByIdAndUpdate(assessmentId, {
                assessmentId,
                studentId,
                teacherId,
                subjectId,
                classId,
                year,
                testOne,
                testTwo,
                testThree,
                exam
            }, { new: true });
        }

        res.send({
            message: "Assessment record updated",
            result: updatedAssessment
        });

    } catch (error) {
        next(error);
    }
}

export const deleteAssessment = async (req: CustomRequest, res: Response, next: NextFunction) => {
    try {

        const { id } = req.params;

        const deletedAssessment = await AssessmentCollection.findByIdAndDelete(id);

        res.send({
            message: "Assessment deleted successfully",
            deletedAssessment
        });

    } catch (error) {
        next(error);
    }
}



interface TermYearClassId {
    term?: string;
    year?: string;
    studentClass?: string;
}

interface AffectiveAssessmentInterface extends TermYearClassId {
    affectiveAssessmentId?: string;
    creativity: string;
    neatness: string;
    respectSchoolRules: string;
    followDirection: string;
    readFluently: string;
    spiritOfCoperation: string;
    acceptsResponsibilities: string;
    completesHomeWork: string;
    memorizesScripturesAccurately: string;
    games: string;
    sports: string;
    artsAndCrafts: string;
    musicSkills: string;
    communicationSkills: string;
    studentId?: string;
}

const affectiveAssessmentValidator = Joi.object({
    creativity: Joi.string().valid("A", "B", "C", "D", "E").required().messages({
        "any.required": "Creativity valueis required",
        "number.base": "Creativity must be a number",
        'any.only': 'Color field must be one of: {{#valids}}.'
    }),
    neatness: Joi.string().required().valid("A", "B", "C", "D", "E").messages({
        "any.required": "Neatness value is required",
        "string.empty": "Neatness can not be empty",
        'any.only': 'Color field must be one of: {{#valids}}.'
    }),
    respectSchoolRules: Joi.string().required().valid("A", "B", "C", "D", "E").messages({
        "any.required": "Respect school rule value is required",
        "string.empty": "Respect school rule can not be empty",
        'any.only': 'Color field must be one of: {{#valids}}.'
    }),
    followDirection: Joi.string().required().valid("A", "B", "C", "D", "E").messages({
        "any.required": "Follows direction value is required",
        "string.empty": "Follows direction can not be empty",
        'any.only': 'Color field must be one of: {{#valids}}.'
    }),
    readFluently: Joi.string().required().valid("A", "B", "C", "D", "E").messages({
        "any.required": "Reads fluently value is required",
        "string.empty": "Reads fluently can not be empty",
        'any.only': 'Color field must be one of: {{#valids}}.'
    }),
    spiritOfCoperation: Joi.string().required().valid("A", "B", "C", "D", "E").messages({
        "any.required": "Spirit of coperation value is required",
        "string.empty": "Spirit of coperation can not be empty",
        'any.only': 'Color field must be one of: {{#valids}}.'
    }),
    acceptsResponsibilities: Joi.string().required().valid("A", "B", "C", "D", "E").messages({
        "any.required": "Accepts responsibility value is required",
        "string.empty": "Accepts responsibility can not be empty",
        'any.only': 'Color field must be one of: {{#valids}}.'
    }),
    completesHomeWork: Joi.string().required().valid("A", "B", "C", "D", "E").messages({
        "any.required": "Completes homework value is required",
        "string.empty": "Completes homework can not be empty",
        'any.only': 'Color field must be one of: {{#valids}}.'
    }),
    memorizesScripturesAccurately: Joi.string().required().valid("A", "B", "C", "D", "E").messages({
        "any.required": "Memorizes Scriptures Accurately valueis required",
        "string.empty": "Memorizes Scriptures Accurately must be a string",
        'any.only': 'Color field must be one of: {{#valids}}.'
    }),
    games: Joi.string().required().valid("A", "B", "C", "D", "E").messages({
        "any.required": "Games value is required",
        "string.empty": "Games can not be empty",
        'any.only': 'Color field must be one of: {{#valids}}.'
    }),
    sports: Joi.string().required().valid("A", "B", "C", "D", "E").messages({
        "any.required": "Sport is required",
        "string.empty": "Sports can not be empty",
        'any.only': 'Color field must be one of: {{#valids}}.'
    }),
    artsAndCrafts: Joi.string().required().valid("A", "B", "C", "D", "E").messages({
        "any.required": "Arts and crafts is required",
        "string.empty": "Arts and crafts can not be empty",
        'any.only': 'Color field must be one of: {{#valids}}.'
    }),
    musicSkills: Joi.string().required().valid("A", "B", "C", "D", "E").messages({
        "any.required": "Music skill is required",
        "string.empty": "Music skill can not be empty",
        'any.only': 'Color field must be one of: {{#valids}}.'
    }),
    communicationSkills: Joi.string().required().valid("A", "B", "C", "D", "E").messages({
        "any.required": "Communication skill is required",
        "string.empty": "Communication skill can not be empty",
        'any.only': 'Color field must be one of: {{#valids}}.'
    }),
    term: Joi.string().optional().allow(""),
    year: Joi.string().optional().allow(""),
    studentClass: Joi.string().optional().allow(""),
    studentId: Joi.string().optional().allow("")
});


export const getClassTeacherClasses = async (req: CustomRequest, res: Response, next: NextFunction) => {
    try {
        
        const result = await staffsCollection.findById(req.userDetails?.userId, "firstName otherNames surname classTeacherOf").populate("classTeacherOf");

        res.send({
            result
        });

    } catch (error) {
        next(error);
    }
}

export const affectiveAssessments = async (req: CustomRequest, res: Response, next: NextFunction) => {
    try {
        
        const {
            term,
            year,
            studentClass,
        }: TermYearClassId = req.body;

        const schoolId = getSchoolId(req);

        const {error} = Joi.object({
            term: Joi.string().required().messages({
                "any.required": "Term is required",
                "string.empty": "Term can not be empty"
            }),
            year: Joi.string().required().messages({
                "any.required": "Year is required",
                "string.empty": "Year can not be empty"
            }),
            studentClass: Joi.string().required().messages({
                "any.required": "Student class is required",
                "string.empty": "Student class can not be empty"
            })
        }).validate({
            term, year, studentClass
        });


        if(error) {
            res.status(422).send({
                errorMessage: error.message
            });
            return;
        }

        const {page, limit} = req.params;

        const result = await affectiveAssessmentCollection.find({
            schoolId, studentClass, year, term
        });

        const students = await studentsCollection.paginate({
            classId: studentClass,
            schoolId
        }, {page: page ? parseInt(page) : 1, limit: limit ? parseInt(limit) : 10, populate: "classId"});

        res.send({
            result,
            students
        });

    } catch (error) {
        next(error);
    }
}

export const createAffectiveAssessment = async (req: CustomRequest, res: Response, next: NextFunction) => {
    try {
        const {
            studentId,
            term,
            year,
            studentClass,
            creativity,
            neatness,
            respectSchoolRules,
            followDirection,
            readFluently,
            spiritOfCoperation,
            acceptsResponsibilities,
            completesHomeWork,
            memorizesScripturesAccurately,
            games,
            sports,
            artsAndCrafts,
            musicSkills,
            communicationSkills
        }: AffectiveAssessmentInterface = req.body;

        console.log(req.body);

        const {error} = affectiveAssessmentValidator.validate({
            studentId,
            term,
            year,
            studentClass,
            creativity,
            neatness,
            respectSchoolRules,
            followDirection,
            readFluently,
            spiritOfCoperation,
            acceptsResponsibilities,
            completesHomeWork,
            memorizesScripturesAccurately,
            games,
            sports,
            artsAndCrafts,
            musicSkills,
            communicationSkills
        });

        if(error) {
            res.status(422).send({
                message: error.message
            });
            return;
        }

        const exists = await affectiveAssessmentCollection.findOne({
            studentId, studentClass, term, year, schoolId: req.userDetails?.schoolId
        });

        if(!exists) {
            const newAffectiveAssessment = await affectiveAssessmentCollection.create({
                studentId,
                term,
                year,
                creativity,
                neatness,
                respectSchoolRules,
                followDirection,
                readFluently,
                studentClass,
                spiritOfCoperation,
                acceptsResponsibilities,
                completesHomeWork,
                memorizesScripturesAccurately,
                games,
                sports,
                artsAndCrafts,
                musicSkills,
                communicationSkills,
                schoolId: req.userDetails?.schoolId
            });
    
            res.status(201).send({
                message: "Affective assessment created",
                result: newAffectiveAssessment
            });
        } else {
            const result = await affectiveAssessmentCollection.findOneAndUpdate({
                studentId, studentClass, term, year, schoolId: req.userDetails?.schoolId
            }, {
                creativity,
                neatness,
                respectSchoolRules,
                followDirection,
                readFluently,
                spiritOfCoperation,
                acceptsResponsibilities,
                completesHomeWork,
                memorizesScripturesAccurately,
                games,
                sports,
                artsAndCrafts,
                musicSkills,
                communicationSkills
            }, {new: true});
    
            res.send({
                message: "Affective assessment updated",
                result
            });
        }


    } catch (error) {
        next(error);
    }
}

// export const updateAffectiveAssessment = async (req: CustomRequest, res: Response, next: NextFunction) => {
//     try {
        
//         const {
//             affectiveAssessmentId,
//             creativity,
//             neatness,
//             respectSchoolRules,
//             followDirection,
//             readFluently,
//             spiritOfCoperation,
//             acceptsResponsibilities,
//             completesHomeWork,
//             memorizesScripturesAccurately,
//             games,
//             sports,
//             artsAndCrafts,
//             musicSkills,
//             communicationSkills,
//         }: AffectiveAssessmentInterface = req.body;
//         console.log("request body", req.body);

        

//     } catch (error) {
//         next(error);
//     }
// }

export const deleteAffectiveAssessment = async (req: CustomRequest, res: Response, next: NextFunction) => {
    try {
        
        const {id} = req.params;

        const affectiveAssessmentDeleted = await affectiveAssessmentCollection.findByIdAndDelete(id);

        res.send({
            message: "Affective assessment deleted successfully",
            affectiveAssessmentDeleted
        });

    } catch (error) {
        next(error);
    }
}

// ==================================== New

export const getAdminAffectiveAssessmentListV2 = async (req: CustomRequest, res: Response, next: NextFunction) => {
    try {
        const affectiveAssessment = await adminAffectiveAssessmentCollection.find({schoolId: req.userDetails?.schoolId});
        res.send({
            result: affectiveAssessment
        });
    } catch (error) {
        next(error);
    }
}

export const addAdminAffectiveAssessmentListV2 = async (req: CustomRequest, res: Response, next: NextFunction) => {
    try {
        
        const {
            title,
            type
        }: {title: String, type: String} = req.body;

        const typeSlug = type.toLocaleLowerCase().replace(/ /g, "_");

        const newRecord = await adminAffectiveAssessmentCollection.create({
            title, type, typeSlug, schoolId: req.userDetails?.schoolId
        });

        res.status(201).send({
            result: newRecord
        });

    } catch (error) {
        next(error);
    }
}

export const updateAdminAffectiveAssessmentListV2 = async (req: CustomRequest, res: Response, next: NextFunction) => {
    try {
        
        const {id} = req.params;

        const {
            title,
            type
        }: {title: String, type: String} = req.body;

        const typeSlug = type.toLocaleLowerCase().replace(/ /g, "_");

        const updatedRecord = await adminAffectiveAssessmentCollection.findByIdAndUpdate(id, {
            title, type, typeSlug, schoolId: req.userDetails?.schoolId
        });

        res.send({
            record: updatedRecord
        });

    } catch (error) {
        next(error);
    }
}

export const deleteAdminAffectiveAssessmentListV2 = async (req: CustomRequest, res: Response, next: NextFunction) => {
    try {
        const {id} = req.params as {id: string};

        await adminAffectiveAssessmentCollection.findByIdAndDelete(id);

        res.send({
            message: "Deleted successfully",
            deletedId: id
        });

    } catch (error) {
        next(error);
    }
}

const teacherAffectiveObjectId = Joi.string().hex().length(24).required();
const teacherAffectivePeriod = Joi.object({
    term: Joi.string().valid("first-term", "second-term", "third-term").required(),
    year: Joi.string().pattern(/\S/).required().messages({
        "string.pattern.base": "Session must not be blank"
    })
}).required().prefs({ convert: false, stripUnknown: { objects: true } });

const teacherAffectiveListBody = teacherAffectivePeriod.keys({
    classTeacherClass: teacherAffectiveObjectId
});
const teacherAffectiveStudentBody = teacherAffectivePeriod.keys({
    studentId: teacherAffectiveObjectId
});
const teacherAffectiveUpdateBody = teacherAffectiveStudentBody.keys({
    studentClass: teacherAffectiveObjectId,
    affectiveAssessments: Joi.array().items(Joi.object({
        _id: teacherAffectiveObjectId,
        title: Joi.string().required(),
        type: Joi.string().required(),
        typeSlug: Joi.string().required(),
        score: Joi.string().valid("A", "B", "C", "D", "E").required()
    })).required()
});
const teacherAffectiveResetBody = teacherAffectiveStudentBody.keys({
    classId: teacherAffectiveObjectId
});

const getTeacherAffectiveAccess = async (req: CustomRequest, res: Response, classId: string) => {
    const user = req.userDetails;
    if (user && user.role !== "teacher") {
        res.status(403).send({ message: "Only teachers can access these assessments" });
        return;
    }
    if (
        typeof user?.userId !== "string" || !isObjectIdOrHexString(user.userId) ||
        typeof user.schoolId !== "string" || !isObjectIdOrHexString(user.schoolId)
    ) {
        res.status(401).send({ message: "Unauthorized or missing session information" });
        return;
    }

    const { userId: classTeacherId, schoolId } = user;
    const assignment = await staffsCollection.exists({
        _id: classTeacherId,
        role: "teacher",
        schoolId,
        classTeacherOf: classId
    });
    if (!assignment) {
        res.status(403).send({ message: "Teacher is not assigned to this class" });
        return;
    }
    return { classTeacherId, schoolId };
};

const hasCurrentAffectiveStudent = async (res: Response, studentId: string, classId: string, schoolId: string) => {
    if (!await studentsCollection.exists({ _id: studentId, schoolId, classId })) {
        res.status(404).send({ message: "Student not found in this class" });
        return false;
    }
    return true;
};

export const getTeacherAffectiveAssessmentV2 = async (req: CustomRequest, res: Response, next: NextFunction) => {
    try {
        const { error, value } = teacherAffectiveListBody.validate(req.body);
        if (error) {
            res.status(400).send({ message: error.message });
            return;
        }
        const { classTeacherClass, term, year } = value;
        const access = await getTeacherAffectiveAccess(req, res, classTeacherClass);
        if (!access) return;
        const { schoolId } = access;

        // The roster is current; only saved assessments are filtered by term and session.
        const [students, affectiveAssessmentFields, teacherAffectiveAssessment] = await Promise.all([
            studentsCollection.find({ schoolId, classId: classTeacherClass }).populate("classId"),
            adminAffectiveAssessmentCollection.find({ schoolId }),
            classTeacherAffectiveAssessmentCollection.find({ schoolId, studentClass: classTeacherClass, term, year })
        ]);

        res.send({
            message: "List sent successfully",
            students,
            affectiveAssessmentFields,
            teacherAffectiveAssessment
        });

    } catch (error) {
        next(error);
    }
}

export const updateAffectiveAssessmentV2 = async (req: CustomRequest, res: Response, next: NextFunction) => {
    try {
        const { error, value } = teacherAffectiveUpdateBody.validate(req.body);
        if (error) {
            res.status(400).send({ message: error.message });
            return;
        }
        const { studentId, studentClass, term, year, affectiveAssessments } = value;
        const access = await getTeacherAffectiveAccess(req, res, studentClass);
        if (!access) return;
        const { schoolId, classTeacherId } = access;

        if (!await hasCurrentAffectiveStudent(res, studentId, studentClass, schoolId)) return;

        const result = await classTeacherAffectiveAssessmentCollection.findOneAndUpdate(
            { studentId, studentClass, term, year, schoolId },
            { $set: { classTeacherId, classTeacherAffectiveAssessments: affectiveAssessments } },
            { returnDocument: "after", upsert: true, runValidators: true }
        );

        res.send({
            message: "AffectiveAssessment updated",
            result
        });

    } catch (error) {
        next(error);
    }
}

export const deleteTeacherAffectivAssessmentV2 = async (req: CustomRequest, res: Response, next: NextFunction) => {
    try {
        const { error, value } = teacherAffectiveResetBody.validate(req.body);
        if (error) {
            res.status(400).send({ message: error.message });
            return;
        }
        const { studentId, classId, term, year } = value;
        const access = await getTeacherAffectiveAccess(req, res, classId);
        if (!access) return;
        const { schoolId } = access;

        if (!await hasCurrentAffectiveStudent(res, studentId, classId, schoolId)) return;

        const deletedAffectiveAssessment = await classTeacherAffectiveAssessmentCollection.findOneAndDelete({
            studentId, studentClass: classId, term, year, schoolId
        });
        if (!deletedAffectiveAssessment) {
            res.status(404).send({ message: "Affective assessment not found" });
            return;
        }

        res.send({
            message: "Affective assessment deleted",
            deletedAffectiveAssessment
        });

    } catch (error) {
        next(error);
    }
}
