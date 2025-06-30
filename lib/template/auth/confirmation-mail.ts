type ConfirmationMailOptions = {
    title: string;
    description: string;
    buttonText: string;
}

/**
 * Generates an HTML email template for account confirmation.
 * @param token
 * @param options
 * @property {string} options.title - The title of the email.
 * @property {string} options.description - The description of the email.
 * @property {string} options.buttonText - The text for the confirmation button.
 *
 * @returns {string} The HTML string for the confirmation email.
 */
export const confirmationMailTemplate = (
    token: string,
    options: ConfirmationMailOptions = {
        title: "Welcome Aboard TODO APP - Confirm Your Registration",
        description: `Thanks for signing up! We’re thrilled to have you here.
      To complete your registration and activate your account, click the button below. It only takes a second!`,
        buttonText: "Confirm My Account"
    }
): string =>  `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Confirm Your Account</title>
  <style>
    body {
      font-family: "Segoe UI", sans-serif;
      background: #f7f9fc;
      margin: 0;
      padding: 0;
    }
    .email-container {
      max-width: 600px;
      margin: 40px auto;
      background-color: #ffffff;
      border-radius: 8px;
      box-shadow: 0 8px 16px rgba(0,0,0,0.1);
      padding: 30px;
    }
    h1 {
      color: #333333;
      font-size: 24px;
      margin-bottom: 16px;
    }
    p {
      color: #555555;
      font-size: 16px;
      line-height: 1.5;
    }
    .button {
      display: inline-block;
      margin-top: 20px;
      padding: 12px 24px;
      background-color: #171717;
      color: #ffffff !important;
      text-decoration: none;
      font-weight: bold;
      border-radius: 6px;
      transition: background-color 0.3s ease;
    }
    .button:hover {
      background-color: #232121;
    }
    .footer {
      margin-top: 30px;
      font-size: 14px;
      color: #888888;
      text-align: center;
    }
  </style>
</head>
<body>
  <div class="email-container">
    <h1>${options.title}</h1>
    <p>
        ${options.description}
    </p>
    <a class="button" href="${token}">${options.buttonText}</a>
    <div class="footer">
      If you didn’t create this account, just ignore this email.
    </div>
  </div>
</body>
</html>
`