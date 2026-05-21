import Anthropic from '@anthropic-ai/sdk';
import { AuditResult } from '@/types';
import { TOOL_NAMES } from '@/data/pricing';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY || 'dummy',
  dangerouslyAllowBrowser: true,
});

export async function generateSummary(result: AuditResult): Promise<{ summary: string; isAiFallback: boolean }> {
  try {
    if (!process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_API_KEY === 'dummy') {
      throw new Error('No Anthropic API Key');
    }

    const toolSummary = result.perTool
      .filter(t => t.monthlySavings > 0)
      .map(t => {
        const toolName = TOOL_NAMES[t.toolId] || t.toolId;
        if (t.recommendation === 'downgrade' || t.recommendation === 'switch') {
          const targetName = `${TOOL_NAMES[t.targetPlan.toolId] || t.targetPlan.toolId} ${t.targetPlan.name}`;
          return `${toolName}: switch to ${targetName} to save $${t.monthlySavings}/mo`;
        }
        return `${toolName}: reduce seats/optimize spend to save $${t.monthlySavings}/mo`;
      })
      .join(', ');

    const prompt = `You are a helpful, finance-savvy engineering manager. Write a concise 2-sentence summary (max 50 words) for a startup founder based on this AI tool spend audit.
    Total monthly savings: $${result.totalMonthlySavings}.
    Key recommendations: ${toolSummary || 'No major savings found. Spend is optimal.'}
    Tone: Professional, direct, encouraging. Do not use generic greetings.`;

    const message = await anthropic.messages.create({
      max_tokens: 150,
      messages: [{ role: 'user', content: prompt }],
      model: 'claude-3-haiku-20240307',
    });
    
    const content = message.content[0];
    if (content.type !== 'text') {
        throw new Error('Expected text content from Anthropic');
    }

    return { summary: content.text, isAiFallback: false };
  } catch (error) {
    console.error('AI Summary failed, using fallback:', error);
    
    // Fallback template
    let summary = '';
    if (result.totalMonthlySavings === 0) {
      summary = "Your AI tool spend is highly optimized. You're on the right plans for your team size and use cases. Keep up the good work!";
    } else {
      summary = `We found $${result.totalMonthlySavings.toLocaleString()}/mo in potential savings. Realigning your tool tiers and seats with your team's actual usage will immediately improve your burn rate.`;
    }
    
    return { summary, isAiFallback: true };
  }
}
