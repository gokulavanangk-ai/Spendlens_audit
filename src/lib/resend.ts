import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY || 're_dummy');

export async function sendLeadEmail(
  to: string,
  savings: number,
  credexRelevant: boolean
) {
  try {
    let html = `<p>Hi there,</p><p>Thanks for using SpendLens.</p><p>Your audit found <strong>$${savings.toLocaleString()}</strong> in potential monthly savings.</p>`;
    
    if (credexRelevant) {
      html += `<p>Since your potential savings are significant, our partner Credex may reach out to help you capture those savings through their discounted AI infrastructure credits.</p>`;
    }
    
    html += `<p>Best,<br/>The SpendLens Team</p>`;

    await resend.emails.send({
      from: 'SpendLens <onboarding@resend.dev>', // Use custom domain in prod
      to: [to], // Note: Resend free tier only allows sending to verified domain emails or the account email. For the assignment, we can use a dummy or a known email.
      subject: 'Your SpendLens AI Spend Audit',
      html,
    });
  } catch (error) {
    console.error('Failed to send email', error);
  }
}
