import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import Anthropic from '@anthropic-ai/sdk'

const anthropic = new Anthropic()
const app = express()
app.use(cors(), express.json())

const LANGUAGE_NAMES = { en: 'English (US)', de: 'German (Germany)', 'pt-BR': 'Brazilian Portuguese (Brazil)' }

app.post('/api/translate', async (req, res) => {
  try {
    const { language, fields } = req.body
    const keys = Object.keys(fields)
    const msg = await anthropic.messages.create({
      model: 'claude-opus-4-7',
      max_tokens: 2048,
      system: [{
        type: 'text',
        text: `You translate marketing microcopy for a hosting/domain company into ${LANGUAGE_NAMES[language]}. Keep tone, length, and register close to the source. Preserve placeholders and punctuation style. Return every requested field, translated, via the return_translations tool — never skip a key.`,
        cache_control: { type: 'ephemeral' }
      }],
      tools: [{
        name: 'return_translations',
        description: 'Return the translated text for every requested field key.',
        input_schema: {
          type: 'object',
          properties: Object.fromEntries(keys.map(k => [k, { type: 'string' }])),
          required: keys
        }
      }],
      tool_choice: { type: 'tool', name: 'return_translations' },
      messages: [{ role: 'user', content: JSON.stringify(fields) }]
    })
    const toolUse = msg.content.find(b => b.type === 'tool_use')
    res.json({ translations: toolUse.input })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'translate_failed' })
  }
})

app.post('/api/shorten', async (req, res) => {
  try {
    const { text, maxChars } = req.body
    const msg = await anthropic.messages.create({
      model: 'claude-opus-4-7',
      max_tokens: 512,
      system: 'You shorten marketing copy to fit a hard character limit while preserving meaning and tone. Return your best attempt via the return_shortened_copy tool, including the exact character count of the text you return.',
      tools: [{
        name: 'return_shortened_copy',
        description: 'Return the shortened copy and its character count.',
        input_schema: {
          type: 'object',
          properties: { shortened_text: { type: 'string' }, char_count: { type: 'integer' } },
          required: ['shortened_text', 'char_count']
        }
      }],
      tool_choice: { type: 'tool', name: 'return_shortened_copy' },
      messages: [{ role: 'user', content: `Max characters: ${maxChars}\n\nText:\n${text}` }]
    })
    const toolUse = msg.content.find(b => b.type === 'tool_use')
    res.json({ text: toolUse.input.shortened_text, charCount: toolUse.input.char_count })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'shorten_failed' })
  }
})

app.listen(8787, () => console.log('recore-tool API on :8787'))
