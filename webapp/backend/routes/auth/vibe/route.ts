import { z } from 'zod'
import { requireAuth } from '@backend/india/auth'
import { answersSchema, updateServerUserAnswers } from '@backend/india/server'
import { vibeQuestions } from '@shared/india/quiz'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const vibeSchema = z.object({
  answers: answersSchema,
})

export async function PATCH(request: Request) {
  const auth = requireAuth(request)
  if (!auth.ok) return auth.response

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return Response.json({ error: 'Expected JSON payload.' }, { status: 400 })
  }

  const parsed = vibeSchema.safeParse(body)
  if (!parsed.success) {
    return Response.json({ error: 'Invalid vibe preferences.' }, { status: 400 })
  }

  const missingQuestion = vibeQuestions.find(q => !parsed.data.answers[q.key])
  if (missingQuestion) {
    return Response.json(
      { error: `All vibe & lifestyle questions are required (missing: ${missingQuestion.title}).` },
      { status: 400 },
    )
  }

  const updated = updateServerUserAnswers(auth.session.sub, parsed.data.answers)
  if (!updated) {
    return Response.json({ error: 'Account not found.' }, { status: 404 })
  }

  return Response.json({
    success: true,
    answers: updated.answers,
  })
}
