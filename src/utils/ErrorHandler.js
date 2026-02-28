import { showToast } from "@/components/ui/Toast";

/**
 * ErrorHandler Utility
 * Translates backend technical errors into user-friendly messages.
 */
export const handleError = (error, showToastFlag = true) => {
    // 1. Extract the raw error message
    const rawMessage = (
        error?.response?.data?.message ||
        error?.message ||
        (typeof error === 'string' ? error : "")
    ) ?? "";

    const statusCode = error?.response?.status || error?.status;

    console.log("ErrorHandler processing:", rawMessage, "Status:", statusCode);

    let friendlyMessage = "An unexpected error occurred. Please try again later.";

    // 2. Handle Unauthorized / Auth errors
    if (statusCode === 401 || rawMessage.toLowerCase().includes("not loggedin")) {
        friendlyMessage = "You are not logged in. Please login to continue.";
        // Suppress automatic toasts for all 401/Auth errors to avoid misleading notifications during transitions
        showToastFlag = false;
    }
    // 3. Handle Prisma Unique Constraint Errors (P2002)
    else if (rawMessage.includes("Unique constraint") || rawMessage.includes("P2002")) {
        if (rawMessage.toLowerCase().includes("code")) {
            friendlyMessage = "This Code is already in use. Please choose a unique one.";
        } else if (rawMessage.toLowerCase().includes("name")) {
            friendlyMessage = "A record with this name already exists.";
        } else {
            friendlyMessage = "This record already exists in our system.";
        }
    }
    // 4. Handle Prisma Record Not Found (P2025)
    else if (rawMessage.includes("Record to update not found") || rawMessage.includes("P2025")) {
        friendlyMessage = "We couldn't find the record you are trying to modify.";
    }
    // 5. Handle Network / Offline Errors
    else if (
        rawMessage.toLowerCase().includes("network error") ||
        rawMessage.toLowerCase().includes("timeout") ||
        rawMessage.toLowerCase().includes("offline")
    ) {
        friendlyMessage = "Connection failed. Please check your internet connection.";
    }
    // 6. Handle standard Validation Errors (status 400 cases)
    else if (rawMessage.length > 0 && rawMessage.length < 100 && !rawMessage.includes("PrismaClientKnownRequestError")) {
        friendlyMessage = rawMessage;
    }

    // Trigger Global Toast only if flag is true
    if (showToastFlag) {
        showToast.error("Error", friendlyMessage);
    }

    return friendlyMessage;
};

export default handleError;
