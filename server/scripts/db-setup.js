use Somyalaya

db.createCollection("users")
db.users.createIndex({ email: 1 }, { unique: true })
db.users.createIndex({ myReferralCode: 1 }, { unique: true, sparse: true })
print("✓ users")

db.createCollection("appointments")
db.appointments.createIndex({ customer: 1 })
db.appointments.createIndex({ designer: 1 })
db.appointments.createIndex({ date: 1 })
print("✓ appointments")

db.createCollection("blueprints")
db.blueprints.createIndex({ category: 1 })
print("✓ blueprints")

db.createCollection("categorycontents")
db.categorycontents.createIndex({ categoryKey: 1 }, { unique: true })
print("✓ categorycontents")

db.createCollection("contacts")
db.contacts.createIndex({ email: 1 })
print("✓ contacts")

db.createCollection("invoices")
db.invoices.createIndex({ invoiceNumber: 1 }, { unique: true })
db.invoices.createIndex({ customer: 1 })
db.invoices.createIndex({ designer: 1 })
db.invoices.createIndex({ project: 1 })
print("✓ invoices")

db.createCollection("leadgenerations")
db.leadgenerations.createIndex({ status: 1 })
db.leadgenerations.createIndex({ customer: 1 })
db.leadgenerations.createIndex({ assignedDesigner: 1 })
print("✓ leadgenerations")

db.createCollection("materials")
db.materials.createIndex({ category: 1 })
db.materials.createIndex({ subCategory: 1 })
print("✓ materials")

db.createCollection("messages")
db.messages.createIndex({ roomId: 1 })
db.messages.createIndex({ senderId: 1 })
db.messages.createIndex({ receiverId: 1 })
print("✓ messages")

db.createCollection("payments")
db.payments.createIndex({ customer: 1 })
db.payments.createIndex({ razorpayOrderId: 1 })
print("✓ payments")

db.createCollection("projects")
db.projects.createIndex({ customer: 1 })
db.projects.createIndex({ designer: 1 })
db.projects.createIndex({ status: 1 })
print("✓ projects")

db.createCollection("questions")
db.questions.createIndex({ category: 1 })
print("✓ questions")

db.createCollection("quotations")
db.quotations.createIndex({ designer: 1 })
db.quotations.createIndex({ customer: 1 })
db.quotations.createIndex({ status: 1 })
print("✓ quotations")

db.createCollection("quoterequests")
db.quoterequests.createIndex({ customer: 1 })
db.quoterequests.createIndex({ assignedDesigner: 1 })
db.quoterequests.createIndex({ status: 1 })
print("✓ quoterequests")

db.createCollection("referrals")
db.referrals.createIndex({ referee: 1 }, { unique: true })
db.referrals.createIndex({ referrer: 1 })
print("✓ referrals")

db.createCollection("transactions")
db.transactions.createIndex({ wallet: 1 })
db.transactions.createIndex({ user: 1 })
db.transactions.createIndex({ expiresAt: 1 })
print("✓ transactions")

db.createCollection("wallets")
db.wallets.createIndex({ user: 1 }, { unique: true })
print("✓ wallets")

