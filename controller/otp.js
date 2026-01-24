const Brevo = require('@getbrevo/brevo'); 
const { otp_data } = require('../services/otp'); 
const apiInstance = new Brevo.TransactionalEmailsApi();
const apiKey = apiInstance.authentications['apiKey'];
apiKey.apiKey = process.env.BREVO_API_KEY;

function otpgenerate() {
    return Math.floor(100000 + Math.random() * 900000);
}

const otp_send = async (req, res) => {
    try {
        const { email } = req.query;
        if (!email) {
            return res.status(400).json({
                success: false,
                message: "Email is required",
            });
        }

        const otp = otpgenerate();

        await sendotp(email, otp);
        
        await otp_data({ email, otp });

        console.log("OTP sent via Brevo API"); 

        return res.json({
            success: true,
            message: "OTP sent successfully",
            email: email,
        });

    } catch (err) {

        console.error("Failed to send OTP:", err.body || err.message);
        return res.status(500).json({
            success: false,
            message: "Failed to send OTP",
            error: err.message,
        });
    }
};


const sendotp = async (toemail, otp) => {
    const SENDER_EMAIL = 'radheshyamdukiya002@gmail.com'; 

    const sendSmtpEmail = new Brevo.SendSmtpEmail();
    
    sendSmtpEmail.subject = "Your OTP Code";
    sendSmtpEmail.htmlContent = `<h3>Your OTP is: <b>${otp}</b></h3>`;
    sendSmtpEmail.sender = { "name": "logn for BLOG", "email": SENDER_EMAIL };
    sendSmtpEmail.to = [{ "email": toemail }];

    try {
       
        await apiInstance.sendTransacEmail(sendSmtpEmail);
    } catch (err) {
        console.error(`Brevo API Error:`, err);
        throw new Error("Failed to send email via Brevo API."); 
    }
};

module.exports = otp_send;