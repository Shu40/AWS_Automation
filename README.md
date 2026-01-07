# AWS Cost Optimizer & Resource Scanner 🚀

A full-stack automation tool that scans an AWS account to identify
unused, idle, and active resources to reduce cloud costs.

## 🔥 Features
- Scan all AWS regions automatically
- Detect unused EC2, EBS, S3, RDS, Lambda
- Active resource cost estimation
- Clean dashboard with charts
- Secure IAM read-only access

## 🛠 Tech Stack
**Frontend**
- React + Vite
- Tailwind CSS
- Axios

**Backend**
- Python (Boto3) / Node.js (AWS SDK)
- REST API

**AWS Services**
- EC2, S3, RDS, Lambda
- CloudWatch
- Cost Explorer

## 📁 Project Structure
frontend/ → React UI
backend/ → AWS automation logic


## ⚙️ Setup Instructions

### Frontend
```bash
cd frontend
npm install

Backend
cd backend
pip install -r requirements.txt
python main.py

🔐 Security

Uses IAM Read-Only access

No AWS credentials stored in code

.env ignored via git

📊 Output

List of unused AWS resources

Estimated monthly cost savings

Downloadable optimization report

🚀 Future Enhancements

Auto-cleanup suggestions

Scheduled scans using EventBridge

Multi-account AWS support

👨‍💻 Author

Shubham Kumar


---

## 🔹 STEP 7: GitHub Push

```bash
git add .
git commit -m "Initial commit: AWS cost optimization automation tool"
git remote add origin https://github.com/USERNAME/aws-cost-optimizer.git
git push -u origin main