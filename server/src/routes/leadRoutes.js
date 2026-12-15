import { Router } from "express";
import { body } from "express-validator";
import { convert, leadController, moveLeadStage, updateLead } from "../controllers/leadController.js";
import { authenticate, authorize } from "../middlewares/auth.js";
import { validate } from "../middlewares/validate.js";

const router = Router();
const salesRoles = ["Administrator", "Manager", "Sales Executive"];

// FUNC-04: Valid lead status values matching the Mongoose enum
const validLeadStatuses = [
  "New",
  "Contacted",
  "Interested",
  "Qualified",
  "Proposal Sent",
  "Negotiation",
  "Converted",
  "Lost"
];

router.use(authenticate);
router.get("/", authorize(...salesRoles), leadController.list);
router.get("/:id", authorize(...salesRoles), leadController.getById);
router.post(
  "/",
  authorize(...salesRoles),
  [
    body("name").isString().notEmpty().withMessage("Name is required"),
    body("company").isString().notEmpty().withMessage("Company is required"),
    body("email").isEmail().normalizeEmail().withMessage("Valid email is required"),
    body("phone").isString().notEmpty().withMessage("Phone is required"),
    body("source").isString().notEmpty().withMessage("Source is required"),
    body("owner").isString().notEmpty().withMessage("Owner is required"),
    // FUNC-04: Validate status is one of the allowed enum values
    body("status")
      .optional()
      .isIn(validLeadStatuses)
      .withMessage(`Status must be one of: ${validLeadStatuses.join(", ")}`),
    // FUNC-05: Validate value is non-negative
    body("value")
      .optional()
      .isFloat({ min: 0 })
      .withMessage("Lead value must be zero or a positive number")
  ],
  validate,
  leadController.create
);
router.patch(
  "/:id", 
  authorize(...salesRoles),
  [
    body("status")
      .optional()
      .isIn(validLeadStatuses)
      .withMessage(`Status must be one of: ${validLeadStatuses.join(", ")}`),
    body("value")
      .optional()
      .isFloat({ min: 0 })
      .withMessage("Lead value must be zero or a positive number")
  ],
  validate,
  updateLead
);
router.put(
  "/:id", 
  authorize(...salesRoles),
  [
    body("status")
      .optional()
      .isIn(validLeadStatuses)
      .withMessage(`Status must be one of: ${validLeadStatuses.join(", ")}`),
    body("value")
      .optional()
      .isFloat({ min: 0 })
      .withMessage("Lead value must be zero or a positive number")
  ],
  validate,
  updateLead
);
router.patch(
  "/:id/stage", 
  authorize(...salesRoles), 
  [
    body("stage")
      .isString()
      .notEmpty()
      .isIn(validLeadStatuses)
      .withMessage(`Stage must be one of: ${validLeadStatuses.join(", ")}`)
  ], 
  validate, 
  moveLeadStage
);
router.put(
  "/:id/stage", 
  authorize(...salesRoles), 
  [
    body("stage")
      .isString()
      .notEmpty()
      .isIn(validLeadStatuses)
      .withMessage(`Stage must be one of: ${validLeadStatuses.join(", ")}`)
  ], 
  validate, 
  moveLeadStage
);
router.post("/:id/convert", authorize(...salesRoles), convert);
router.delete("/:id", authorize("Administrator", "Manager"), leadController.remove);

export default router;
