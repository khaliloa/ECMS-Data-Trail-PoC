export const MISSIONS = [
  {
    id: 1,
    code: 'M1',
    title: 'The Uninvited Access',
    topic: 'Unauthorised access & information sharing',
    badgeName: 'Access Guardian',
    badgeIcon: '🛡️',
    badgeColor: '#00A19C',
    initialObjective: 'Click your glowing Laptop to inspect an incoming Microsoft Teams request.',
    notification: {
      kind: 'teams',
      appName: 'Microsoft Teams',
      senderId: 'raju',
      senderName: 'Raju',
      timestamp: '09:48 AM',
      preview: '"Hey! Can you download and forward that ECMS file for the 10 AM meeting?"'
    },
    principle: 'Convenience and meeting urgency never justify bypassing ECMS access controls. Sharing restricted files directly strips away audit trails and permission checks.',
    reminder: 'Always verify access permissions in ECMS and guide colleagues to the official Access Request workflow.'
  },
  {
    id: 2,
    code: 'M2',
    title: 'Lunch Talk',
    topic: 'Confidentiality & accidental disclosure',
    badgeName: 'Mindful Communicator',
    badgeIcon: '💬',
    badgeColor: '#763F98',
    initialObjective: 'Walk to or click the Pantry Lunch Table to join Mei and Sam.',
    notification: {
      kind: 'alert',
      appName: 'Workplace Activity',
      senderId: 'mei',
      senderName: 'Mei & Sam',
      timestamp: '12:30 PM',
      preview: 'Lunch break at the Pantry Table — click the table to join the conversation.'
    },
    principle: 'Confidential ECMS information must be protected in casual settings too—such as pantries, lifts, and lunches—not only inside digital folders.',
    reminder: 'Pause sensitive topics around unauthorised colleagues and promptly log accidental disclosures so they can be managed.'
  },
  {
    id: 3,
    code: 'M3',
    title: 'The Wrong Recipient',
    topic: 'Accidental disclosure & incident response',
    badgeName: 'Swift Responder',
    badgeIcon: '📨',
    badgeColor: '#20419A',
    initialObjective: 'Click your Laptop to review an urgent Sent Mail delivery check.',
    notification: {
      kind: 'email',
      appName: 'Corporate Mail',
      senderId: 'amir',
      senderName: 'Sent Items • Auto-Check',
      timestamp: '02:14 PM',
      subject: 'RE: Confidential — 2026 Salary Review Sheet',
      preview: 'Sent to david.tan@corp.internal — verify recipient authorisation immediately!'
    },
    principle: 'Simply deleting an email from your Sent folder does not remove it from the recipient’s inbox. Prompt reporting helps limit impact and protect affected data.',
    reminder: 'Double-check recipient names before sending, and if an error occurs, notify the recipient and escalate through the ECMS Governance Portal.'
  },
  {
    id: 4,
    code: 'M4',
    title: 'The Digital Leftover',
    topic: 'Access lifecycle management',
    badgeName: 'Lifecycle Steward',
    badgeIcon: '🔑',
    badgeColor: '#BFD730',
    initialObjective: 'Meet Mei in the glass Meeting Room to review her ECMS permissions.',
    notification: {
      kind: 'teams',
      appName: 'Microsoft Teams',
      senderId: 'mei',
      senderName: 'Mei Lim',
      timestamp: '03:40 PM',
      preview: '"Hey Amir, I’m in the Meeting Room — can you check something in my ECMS folder list?"'
    },
    principle: 'Access permissions belong to current job roles—not personal trust or continued employment. Transfers between departments require timely access reviews.',
    reminder: 'Flag outdated ECMS permissions whenever someone changes roles so least-privilege access stays accurate.'
  },
  {
    id: 5,
    code: 'M5',
    title: 'The Paper Trail',
    topic: 'Physical document handling & confidentiality',
    badgeName: 'Clean Desk Champion',
    badgeIcon: '🗂️',
    badgeColor: '#FDB924',
    initialObjective: 'Inspect the cluttered workstation (beside yours) and sort all unattended papers.',
    notification: {
      kind: 'alert',
      appName: 'Floor Walk Observation',
      senderId: 'sam',
      senderName: 'Shared Workstation #04',
      timestamp: '04:55 PM',
      preview: 'Unattended confidential folders and printed drafts spotted — click the messy desk!'
    },
    principle: 'Printed ECMS records carry the same confidentiality rules as digital files. Official records must be retained securely, while authorised confidential disposals are shredded and non-confidential paper is recycled.',
    reminder: 'Keep desks clear when stepping away, check retention status before shredding, and never place confidential papers in ordinary bins.'
  }
];

export const M2_DIALOGUES = [
  {
    speaker: 'mei',
    expr: { amir: 'happy', mei: 'happy', sam: 'happy' },
    text: 'Finally lunch! How is your morning going, Amir? Busy week?'
  },
  {
    speaker: 'amir',
    expr: { amir: 'happy', mei: 'happy', sam: 'surprised' },
    text: 'Super busy—we just got the confidential Project Horizon supplier bid of $1.4M and staff restructuring draft in ECMS!',
    alert: '⚠️ Oops! Confidential project details spoken aloud!'
  },
  {
    speaker: 'sam',
    expr: { amir: 'concerned', mei: 'surprised', sam: 'confused' },
    text: 'Wait—staff restructuring? I work in Events & Comms, I haven’t heard anything about Project Horizon yet!'
  }
];

export const M4_DIALOGUES = [
  {
    speaker: 'mei',
    expr: { amir: 'happy', mei: 'happy' },
    text: 'Hey Amir! Thanks for helping me prep the Marketing campaign slides in the meeting room.'
  },
  {
    speaker: 'mei',
    expr: { amir: 'surprised', mei: 'confused' },
    text: 'Funny thing though—I transferred from Finance (Dept A) to Marketing (Dept B) last month, yet I can still open confidential Finance Audit folders in ECMS!'
  }
];

export const M5_DOCUMENTS = [
  {
    id: 'doc1',
    title: 'Signed Client Contract',
    tag: 'CONFIDENTIAL • OFFICIAL RECORD',
    retention: 'Retain 7 Years (ECMS Retention Rule)',
    cls: 'class-confidential',
    desc: 'Original ink-signed agreement; legally required master copy.',
    target: 'cabinet',
    x: 10, y: 12, rot: -5, color: '#FFF5F6'
  },
  {
    id: 'doc2',
    title: 'Board Meeting Minutes',
    tag: 'CONFIDENTIAL • OFFICIAL RECORD',
    retention: 'Permanent Governance Archive',
    cls: 'class-confidential',
    desc: 'Approved executive governance record for secure cabinet storage.',
    target: 'cabinet',
    x: 52, y: 10, rot: 4, color: '#F0F4FF'
  },
  {
    id: 'doc3',
    title: 'Internal Project Draft (Copy)',
    tag: 'INTERNAL • UNNECESSARY DUPLICATE',
    retention: 'Superseded by ECMS v4.0 • Disposal Authorised',
    cls: 'class-internal',
    desc: 'Outdated working printout containing confidential project figures.',
    target: 'shredder',
    x: 24, y: 42, rot: -3, color: '#FEFCE8'
  },
  {
    id: 'doc4',
    title: 'Personal Data Form (Extra Copy)',
    tag: 'SENSITIVE PII • DUPLICATE COPY',
    retention: 'Original Scanned to ECMS • Disposal Authorised',
    cls: 'class-restricted',
    desc: 'Duplicate HR medical leave printout left unattended on desk.',
    target: 'shredder',
    x: 62, y: 38, rot: 6, color: '#FAF5FF'
  },
  {
    id: 'doc5',
    title: 'Old Pantry Menu',
    tag: 'PUBLIC • GENERAL',
    retention: 'Expired Cafeteria Flyer',
    cls: 'class-public',
    desc: 'Last quarter’s lunch menu; contains zero sensitive information.',
    target: 'recycle',
    x: 12, y: 69, rot: 3, color: '#F0FDFA'
  },
  {
    id: 'doc6',
    title: 'Previous Office Event Poster',
    tag: 'NON-CONFIDENTIAL',
    retention: 'Past Social Activity Flyer',
    cls: 'class-public',
    desc: 'Printed flyer from last month’s team wellness afternoon.',
    target: 'recycle',
    x: 54, y: 68, rot: -4, color: '#FFFFFF'
  }
];
