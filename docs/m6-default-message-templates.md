# M6 — Default message templates (seed data)

The four messages to automate from questionnaire #13 (lead acknowledgement,
consultation reminder, quote sent, payment reminder), as **data** in the
**Message Template** object. Owner/Admin edits the text; `{{placeholders}}` are
filled at send time. All English (EN) WhatsApp defaults — add Hindi/Telugu
copies as needed.

> **Status (deferred):** a WhatsApp **provider is not chosen yet** (the 🔴 #13
> decision — you chose to build templates and decide the provider later), and the
> automated sends are logic functions awaiting the runtime. So these texts are
> ready to review and, once a provider + number exist, to submit for **Meta
> approval** and wire to triggers. Enter them in the UI (Message Templates → New)
> or load from [`seed/m6-message-templates.json`](../seed/m6-message-templates.json).
> Set each one's **Meta approval** to *Approved* only after the provider approves it.

| Trigger | Channel | Body | Placeholders |
|---|---|---|---|
| Lead acknowledgement | WhatsApp | Hi {{clientName}}, thank you for reaching out to Lakhi Interiors! We've received your enquiry and our team will call you shortly. — Team Lakhi Interiors | clientName |
| Consultation reminder | WhatsApp | Hi {{clientName}}, a reminder for your design consultation with Lakhi Interiors on {{consultationDate}} at {{consultationTime}}. Reply here if you'd like to reschedule. | clientName, consultationDate, consultationTime |
| Quote sent | WhatsApp | Hi {{clientName}}, your quote from Lakhi Interiors is ready — ₹{{quoteAmount}} for {{projectScope}}. Download it here: {{quoteLink}} — happy to walk you through it. Reply with any questions. | clientName, quoteAmount, projectScope, quoteLink |
| Payment reminder | WhatsApp | Hi {{clientName}}, a gentle reminder that your payment of ₹{{amountDue}} for {{milestoneName}} is due on {{dueDate}}. Thank you for choosing Lakhi Interiors. | clientName, amountDue, milestoneName, dueDate |

**WhatsApp provider options (to decide):** Meta WhatsApp Cloud API (direct,
cheapest, more setup) or an Indian BSP — Interakt / AiSensy / Wati / Gupshup
(easier, monthly fee). The business WhatsApp **number** is an app variable set
before go-live. Provider API keys come from environment / app variables, never
committed.
