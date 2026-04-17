from fpdf import FPDF

class PDF(FPDF):
    def header(self):
        self.set_font('Arial', 'B', 20)
        self.set_text_color(33, 37, 41)
        self.cell(0, 15, 'Privacy Policy & User Guidance', 0, 1, 'C')
        self.set_font('Arial', 'I', 12)
        self.set_text_color(108, 117, 125)
        self.cell(0, 10, 'Secure IntelliVote System', 0, 1, 'C')
        self.ln(10)

    def footer(self):
        self.set_y(-15)
        self.set_font('Arial', 'I', 8)
        self.set_text_color(108, 117, 125)
        self.cell(0, 10, f'Page {self.page_no()}', 0, 0, 'C')

    def chapter_title(self, title):
        self.set_font('Arial', 'B', 14)
        self.set_text_color(0, 102, 204)
        self.cell(0, 10, title, 0, 1, 'L')
        self.ln(2)

    def chapter_body(self, body):
        self.set_font('Arial', '', 11)
        self.set_text_color(51, 51, 51)
        self.multi_cell(0, 6, body)
        self.ln(4)

pdf = PDF()
pdf.add_page()

sections = [
    ("1. Introduction", 
     "Welcome to the Secure IntelliVote System. This Privacy Policy details our procedures regarding the collection, "
     "use, and disclosure of your information when you use our voting application. We are highly committed to "
     "safeguarding your privacy and ensuring a secure voting environment."),
    
    ("2. Information We Collect", 
     "We may collect personal identification information including, but not limited to, your name, voter ID, "
     "contact details, and demographic information required for the purpose of the election. This information is "
     "strictly used for authentication and ensuring the integrity of the electoral process."),
    
    ("3. How We Use Your Data", 
     "Your data is solely used to verify your eligibility, record your vote securely, and prevent fraudulent "
     "activities. We implement advanced anomaly detection algorithms to monitor for "
     "suspicious activities in real-time. We never share or sell your data to third parties."),
    
    ("4. Data Security & Encryption", 
     "Security is our top priority. All sensitive information, including your vote, is encrypted using robust "
     "AES-256 encryption. Furthermore, we mandate SHA-256 hash chains to preserve the immutable integrity of "
     "the voting records. Our platform adheres strictly to modern web security standards."),
    
    ("5. Your Rights", 
     "You have the right to access, update, and request the deletion of your personal data. Should you have any "
     "concerns regarding your data, please reach out to our dedicated support team."),
    
    ("6. Support and Help", 
     "If you require further guidance, have questions about your privacy, or need technical assistance with the "
     "application, please do not hesitate to contact our support team:\n\n"
     "Email: ajad786mohammad@gmail.com\n"
     "Phone: 8074285216")
]

for title, body in sections:
    pdf.chapter_title(title)
    pdf.chapter_body(body)

pdf.output('Privacy_Policy_Sample.pdf')
print("PDF generated successfully.")
