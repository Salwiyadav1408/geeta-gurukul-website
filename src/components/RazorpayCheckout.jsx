
import React, { useState } from "react";
import { createPaymentOrder, verifyPayment } from "../services/paymentService";

const loadRazorpayScript = () => {
    return new Promise((resolve) => {
        const script = document.createElement("script");

        script.src = "https://checkout.razorpay.com/v1/checkout.js";
        script.onload = () => resolve(true);
        script.onerror = () => resolve(false);

        document.body.appendChild(script);
    });
};

function RazorpayCheckout({
    purpose = "zoom_access",
    buttonLabel = "Get Zoom Access",
    onSuccess
}) {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handlePayment = async () => {
        try {
            setLoading(true);
            setError("");

            // Load Razorpay Checkout
            const loaded = await loadRazorpayScript();

            if (!loaded) {
                throw new Error("Unable to load Razorpay. Check your internet connection.");
            }

            // Create order on backend
            const orderData = await createPaymentOrder(purpose);

            if (!orderData.success) {
                throw new Error(orderData.message || "Unable to create payment order.");
            }

            // Razorpay checkout configuration
            const options = {
                key: orderData.keyId,
                amount: orderData.amount,
                currency: orderData.currency,
                name: "Geeta Gurukul",
                description:
                    purpose === "zoom_access"
                        ? "One-time Zoom Programme Access"
                        : "Conditional Success Fee",
                order_id: orderData.orderId,

                handler: async function (response) {
                    try {
                        const verification = await verifyPayment(response);

                        if (verification.success) {
                            alert("Payment successful! Your payment has been verified.");

                            if (onSuccess) {
                                onSuccess(verification);
                            }
                        }
                    } catch (err) {
                        setError(
                            err.response?.data?.message ||
                            "Payment verification failed. Please contact support."
                        );
                    } finally {
                        setLoading(false);
                    }
                },

                prefill: {
                    name: "",
                    email: "",
                    contact: ""
                },

                theme: {
                    color: "#123C36"
                },

                modal: {
                    ondismiss: function () {
                        setLoading(false);
                    }
                }
            };

            const razorpay = new window.Razorpay(options);

            razorpay.on("payment.failed", function (response) {
                setError(
                    response.error?.description || "Payment failed. Please try again."
                );
                setLoading(false);
            });

            razorpay.open();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                "Something went wrong."
            );
            setLoading(false);
        }
    };

    return (
        <div className="razorpay-payment">
            <button
                type="button"
                onClick={handlePayment}
                disabled={loading}
                className="razorpay-button"
            >
                {loading ? "Please wait..." : buttonLabel}
            </button>

            {error && (
                <p className="payment-error">
                    {error}
                </p>
            )}
        </div>
    );
}

export default RazorpayCheckout;
