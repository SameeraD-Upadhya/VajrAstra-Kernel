export interface PresetItem {
  id: string;
  label: string;
  text: string;
}

export const PRESETS: PresetItem[] = [
  {
    id: "sbi-kyc",
    label: "SBI KYC Expiry SMS",
    text: "Dear Customer, your SBI YONO account will be blocked today due to pending KYC. Update immediately within 2 hours at http://bit.ly/sbi-kyc-verify-now or call 9876543210.",
  },
  {
    id: "upi-collect",
    label: "UPI Collect Refund",
    text: "Congratulations! Your ₹4,500 cashback refund is ready. Accept the UPI collect request from merchant.refund@okaxis and enter your UPI PIN to receive ₹4,500 into your account.",
  },
  {
    id: "digital-arrest",
    label: "CBI Digital Arrest",
    text: "This is CBI Crime Branch. An FIR for money laundering has been registered against your Aadhaar. You are under digital arrest. Stay on Skype video call, do not tell anyone in your family, and transfer ₹50,000 for verification.",
  },
  {
    id: "courier-customs",
    label: "Fake Courier Customs",
    text: "IndiaPost: Your parcel is held at Mumbai Customs. Pay ₹299 clearance fee within 24 hours at https://indiapost-parcel.xyz/pay to avoid return.",
  },
  {
    id: "wfh-task",
    label: "WFH Task Scam",
    text: "Work from home part-time job! Earn ₹3,000 daily by liking & subscribing on Telegram task. Guaranteed returns. Install AnyDesk for onboarding or join https://task-earn.top/join",
  },
  {
    id: "electricity-cut",
    label: "Electricity Cut",
    text: "Dear Consumer, your electricity power will be disconnected tonight at 9:30 PM because previous month bill not updated. Call electricity officer 98765-43210 immediately.",
  },
  {
    id: "hinglish-kyc",
    label: "Hinglish KYC",
    text: "Alert: Aapka SBI account band ho jayega aaj raat. Turant KYC update kare http://sbi-kyc.xyz/update par ya OTP bhejo.",
  },
  {
    id: "legit-otp",
    label: "Legit Bank OTP",
    text: "Your HDFC Bank OTP is 482910 for transaction of Rs. 1,250.00. Do not share this OTP with anyone.",
  },
];
