import {Task} from "@/lib/generated/prisma";

type overdueTaskTemplateOptions = {
    title: string;
    task: Task;
}

/**
 * Generates an HTML email template for overdue task notifications.
 * @param options - Contains the title of the email and the task details.
 * @returns {string} The HTML string for the overdue task notification email.
 */
export const overdueTaskTemplate = (
    {title, task}: overdueTaskTemplateOptions
): string => {
    return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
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
    <h1>${title}</h1>
    <div>
        <li>
            <strong style="color: firebrick">${task.title}</strong> - Due: ${new Date(task.dueDate).toLocaleDateString()}
            <p>${task.description}</p>
            <a class="button" href="${process.env.NEXT_BASE_URL}/?title=${task.title}">View Task</a>
        </li>
    </div>
  </div>
</body>
</html>
`
}