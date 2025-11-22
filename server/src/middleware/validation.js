import { body, param, query, validationResult } from "express-validator";

/**
Validation result checker middleware
*/
export const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: errors.array().map((err) => ({
        field: err.path,
        message: err.msg,
      })),
    });
  }
  next();
};

// ============= AUTH VALIDATIONS =============
export const registerValidation = [
  body("loginId")
    .trim()
    .notEmpty()
    .withMessage("Login ID is required")
    .isLength({ min: 6, max: 12 })
    .withMessage("Login ID must be between 6-12 characters")
    .matches(/^[a-zA-Z0-9]+$/)
    .withMessage("Login ID should be unique and must contain only letters and numbers"),
  body("email")
    .isEmail()
    .normalizeEmail()
    .withMessage("Please provide a valid email")
    .custom((value) => {
      // Email should be unique (checked in controller as well)
      return true;
    })
    .withMessage("Email ID should not be a duplicate in database"),
  body("password")
    .isLength({ min: 8 })
    .withMessage("Password must be in more than 8 characters")
    .matches(/[a-z]/)
    .withMessage("Password must contain a small case letter")
    .matches(/[A-Z]/)
    .withMessage("Password must contain a large case letter")
    .matches(/[!@#$%^&*(),.?":{}|<>]/)
    .withMessage("Password must contain a special character"),
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Name is required")
    .isLength({ min: 2, max: 100 })
    .withMessage("Name must be between 2 and 100 characters"),
  validate,
];

export const loginValidation = [
  body("loginId")
    .trim()
    .notEmpty()
    .withMessage("Login ID is required"),
  body("password").notEmpty().withMessage("Password is required"),
  validate,
];

// ============= PASSWORD RESET VALIDATIONS =============
export const requestOTPValidation = [
  body("email")
    .isEmail()
    .normalizeEmail()
    .withMessage("Please provide a valid email"),
  validate,
];

export const verifyOTPValidation = [
  body("email")
    .isEmail()
    .normalizeEmail()
    .withMessage("Please provide a valid email"),
  body("otp")
    .isLength({ min: 6, max: 6 })
    .isNumeric()
    .withMessage("OTP must be 6 digits"),
  validate,
];

export const resetPasswordValidation = [
  body("email")
    .isEmail()
    .normalizeEmail()
    .withMessage("Please provide a valid email"),
  body("otp")
    .isLength({ min: 6, max: 6 })
    .isNumeric()
    .withMessage("OTP must be 6 digits"),
  body("newPassword")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters"),
  validate,
];

// ============= PRODUCT VALIDATIONS =============
export const createProductValidation = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Product name is required")
    .isLength({ max: 200 })
    .withMessage("Product name too long"),
  body("sku")
    .trim()
    .notEmpty()
    .withMessage("SKU is required")
    .isLength({ max: 100 })
    .withMessage("SKU too long"),
  body("category")
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage("Category too long"),
  body("unit_of_measure")
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage("Unit of measure too long"),
  body("per_unit_cost")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Per unit cost must be a positive number"),
  body("reorder_level")
    .optional()
    .isInt({ min: 0 })
    .withMessage("Reorder level must be a positive integer"),
  validate,
];

export const updateProductValidation = [
  param("id").isInt({ min: 1 }).withMessage("Invalid product ID"),
  body("name")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Product name cannot be empty"),
  body("per_unit_cost")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Per unit cost must be a positive number"),
  body("reorder_level")
    .optional()
    .isInt({ min: 0 })
    .withMessage("Reorder level must be a positive integer"),
  validate,
];

export const idParamValidation = [
  param("id").isInt({ min: 1 }).withMessage("Invalid ID"),
  validate,
];

// ============= OPERATION VALIDATIONS =============
export const createOperationValidation = [
  body("type")
    .isIn(["receipt", "delivery", "transfer", "adjustment"])
    .withMessage("Invalid operation type"),
  body("products")
    .isArray({ min: 1 })
    .withMessage("At least one product is required"),
  body("products.*.product_id")
    .isInt({ min: 1 })
    .withMessage("Invalid product ID"),
  body("products.*.quantity")
    .isInt({ min: 1 })
    .withMessage("Quantity must be at least 1"),
  body("from_location_id")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Invalid from location ID"),
  body("to_location_id")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Invalid to location ID"),
  body("contact")
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage("Contact name too long"),
  body("responsible")
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage("Responsible name too long"),
  body("schedule_date")
    .optional()
    .isISO8601()
    .withMessage("Invalid date format"),
  validate,
];

export const updateOperationValidation = [
  param("id").isInt({ min: 1 }).withMessage("Invalid operation ID"),
  body("contact")
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage("Contact name too long"),
  body("responsible")
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage("Responsible name too long"),
  body("status")
    .optional()
    .isIn(["draft", "waiting", "ready", "done", "canceled"])
    .withMessage("Invalid status"),
  validate,
];

// ============= WAREHOUSE VALIDATIONS =============
export const createWarehouseValidation = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Warehouse name is required")
    .isLength({ max: 200 })
    .withMessage("Warehouse name too long"),
  body("short_code")
    .trim()
    .notEmpty()
    .withMessage("Short code is required")
    .isLength({ max: 10 })
    .withMessage("Short code too long")
    .matches(/^[A-Z0-9]+$/)
    .withMessage("Short code must contain only uppercase letters and numbers"),
  body("address")
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage("Address too long"),
  validate,
];
export const createLocationValidation = [
  param("id").isInt({ min: 1 }).withMessage("Invalid warehouse ID"),
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Location name is required")
    .isLength({ max: 100 })
    .withMessage("Location name too long"),
  validate,
];

// ============= QUERY VALIDATIONS =============
export const paginationValidation = [
  query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Page must be a positive integer"),
  query("limit")
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage("Limit must be between 1 and 100"),
  validate,
];

export const searchValidation = [
  query("search")
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage("Search query too long"),
  validate,
];
