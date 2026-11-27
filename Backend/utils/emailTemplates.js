const getOtpEmailTemplate = (otp, purposeTitle, actionDescription) => {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 550px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 8px; background-color: #ffffff;">
      <div style="text-align: center; margin-bottom: 24px;">
        <h1 style="color: #4f46e5; margin: 0; font-size: 26px;">Eventure</h1>
        <p style="color: #64748b; font-size: 14px; margin-top: 4px;">Smart Event Discovery & Booking</p>
      </div>
      <div style="padding: 20px; background-color: #f8fafc; border-radius: 6px; text-align: center;">
        <h2 style="color: #1e293b; margin-top: 0; font-size: 18px;">${purposeTitle}</h2>
        <p style="color: #475569; font-size: 14px; line-height: 1.5;">${actionDescription}</p>
        <div style="margin: 24px 0;">
          <span style="display: inline-block; font-size: 32px; font-weight: bold; letter-spacing: 6px; color: #4f46e5; background: #e0e7ff; padding: 12px 24px; border-radius: 6px;">
            ${otp}
          </span>
        </div>
        <p style="color: #94a3b8; font-size: 12px; margin-bottom: 0;">This code is valid for 10 minutes. If you did not request this, please ignore this email.</p>
      </div>
      <div style="text-align: center; margin-top: 24px; color: #94a3b8; font-size: 12px;">
        &copy; ${new Date().getFullYear()} Eventure Inc. All rights reserved.
      </div>
    </div>
  `;
};

const getBookingStatusEmailTemplate = ({
  userName,
  bookingRef,
  eventTitle,
  eventDate,
  ticketCount,
  totalAmount,
  status,
  remarks,
}) => {
  const isConfirmed = status === "confirmed";
  const badgeColor = isConfirmed ? "#10b981" : "#ef4444";
  const statusText = isConfirmed ? "Confirmed" : "Rejected";

  return `
    <div style="font-family: Arial, sans-serif; max-width: 550px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 8px; background-color: #ffffff;">
      <div style="text-align: center; margin-bottom: 20px;">
        <h1 style="color: #4f46e5; margin: 0; font-size: 26px;">Eventure</h1>
        <p style="color: #64748b; font-size: 14px; margin-top: 4px;">Booking Update Notification</p>
      </div>
      <div style="padding: 20px; background-color: #f8fafc; border-radius: 6px;">
        <p style="color: #1e293b; font-size: 15px;">Hello <strong>${userName}</strong>,</p>
        <p style="color: #475569; font-size: 14px;">Your booking status has been updated:</p>
        <div style="text-align: center; margin: 16px 0;">
          <span style="display: inline-block; padding: 6px 16px; border-radius: 9999px; font-weight: bold; font-size: 14px; color: #ffffff; background-color: ${badgeColor};">
            ${statusText.toUpperCase()}
          </span>
        </div>
        <table style="width: 100%; border-collapse: collapse; font-size: 14px; color: #334155; margin-top: 16px;">
          <tr>
            <td style="padding: 6px 0; font-weight: bold;">Booking Reference:</td>
            <td style="padding: 6px 0; text-align: right; font-family: monospace;">${bookingRef}</td>
          </tr>
          <tr>
            <td style="padding: 6px 0; font-weight: bold;">Event:</td>
            <td style="padding: 6px 0; text-align: right;">${eventTitle}</td>
          </tr>
          <tr>
            <td style="padding: 6px 0; font-weight: bold;">Event Date:</td>
            <td style="padding: 6px 0; text-align: right;">${eventDate}</td>
          </tr>
          <tr>
            <td style="padding: 6px 0; font-weight: bold;">Tickets:</td>
            <td style="padding: 6px 0; text-align: right;">${ticketCount}</td>
          </tr>
          <tr>
            <td style="padding: 6px 0; font-weight: bold;">Total Amount:</td>
            <td style="padding: 6px 0; text-align: right;">$${totalAmount}</td>
          </tr>
          ${
            remarks
              ? `<tr><td style="padding: 6px 0; font-weight: bold;">Admin Remarks:</td><td style="padding: 6px 0; text-align: right; color: #64748b;">${remarks}</td></tr>`
              : ""
          }
        </table>
      </div>
      <div style="text-align: center; margin-top: 24px; color: #94a3b8; font-size: 12px;">
        &copy; ${new Date().getFullYear()} Eventure Inc. All rights reserved.
      </div>
    </div>
  `;
};

module.exports = {
  getOtpEmailTemplate,
  getBookingStatusEmailTemplate,
};

