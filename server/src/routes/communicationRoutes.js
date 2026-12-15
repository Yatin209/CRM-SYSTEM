import { Router } from "express";
import { authenticate, authorize } from "../middlewares/auth.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { successResponse, errorResponse } from "../utils/apiResponse.js";
import {
  sendEmail,
  addInternalNote,
  getLeadHistory,
  getCustomerHistory,
} from "../services/communicationActions.js";

const router = Router();

// RBAC-02: Lead-related communications should follow the same role boundary as Lead access
const leadAccessRoles = ["Administrator", "Manager", "Sales Executive"];

router.use(authenticate);

// Send email - only roles with lead access can send emails to leads
router.post(
  "/send-email",
  authorize(...leadAccessRoles),
  asyncHandler(async (req, res) => {
    const communication = await sendEmail({
      ...req.body,
      user: req.user,
    });
    return successResponse(res, "Email sent successfully", communication);
  })
);

// Internal note - only roles with lead access
router.post(
  "/internal-note",
  authorize(...leadAccessRoles),
  asyncHandler(async (req, res) => {
    const note = await addInternalNote({
      ...req.body,
      user: req.user,
    });
    return successResponse(res, "Internal note added", note, {}, 201);
  })
);

// Lead history - only roles with lead access
router.get(
  "/lead/:leadId/history",
  authorize(...leadAccessRoles),
  asyncHandler(async (req, res) => {
    const history = await getLeadHistory(req.params.leadId);
    return successResponse(res, "Lead history retrieved", history);
  })
);

// Customer history - accessible to all authenticated users
router.get(
  "/customer/:customerId/history",
  asyncHandler(async (req, res) => {
    const history = await getCustomerHistory(req.params.customerId);
    return successResponse(res, "Customer history retrieved", history);
  })
);

export default router;
