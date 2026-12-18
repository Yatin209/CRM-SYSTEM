import { Router } from "express";
import { body } from "express-validator";
import { campaignController } from "../controllers/campaignController.js";
import { authenticate, authorize } from "../middlewares/auth.js";
import { validate } from "../middlewares/validate.js";

const router = Router();

const crmRoles = ["Administrator", "Manager", "Sales Executive"];

router.use(authenticate);

router.get("/", authorize(...crmRoles), campaignController.list);

router.get("/:id", authorize(...crmRoles), campaignController.getById);

router.post(
  "/",
  authorize("Administrator", "Manager"),
  [
    body("name").notEmpty(),
    body("type").notEmpty(),
    body("owner").notEmpty(),
    body("customer").optional({ checkFalsy: true }).isString(),
    body("startDate").isISO8601(),
    body("endDate")
      .isISO8601()
      .custom((value, { req }) => {
        if (new Date(value) < new Date(req.body.startDate)) {
          throw new Error("End date must be on or after start date");
        }
        return true;
      }),
  ],
  validate,
  campaignController.create,
);

router.patch(
  "/:id",
  authorize("Administrator", "Manager"),
  [
    body("startDate").optional().isISO8601(),
    body("endDate")
      .optional()
      .isISO8601()
      .custom((value, { req }) => {
        if (req.body.startDate && new Date(value) < new Date(req.body.startDate)) {
          throw new Error("End date must be on or after start date");
        }
        return true;
      }),
  ],
  validate,
  campaignController.update,
);

router.put(
  "/:id",
  authorize("Administrator", "Manager"),
  [
    body("startDate").optional().isISO8601(),
    body("endDate")
      .optional()
      .isISO8601()
      .custom((value, { req }) => {
        if (req.body.startDate && new Date(value) < new Date(req.body.startDate)) {
          throw new Error("End date must be on or after start date");
        }
        return true;
      }),
  ],
  validate,
  campaignController.update,
);

router.delete("/:id", authorize("Administrator"), campaignController.remove);

export default router;
