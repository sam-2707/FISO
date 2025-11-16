#!/usr/bin/env python3
"""
Groq AI Chatbot Service
Enhanced chatbot with Groq API for cloud cost optimization assistance
"""

import os
import json
import asyncio
import aiohttp
from datetime import datetime
from typing import Dict, List, Optional, Any
import logging

logger = logging.getLogger(__name__)

class GroqChatbotService:
    def __init__(self):
        self.api_key = os.getenv('GROQ_API_KEY')
        self.base_url = 'https://api.groq.com/openai/v1'
        self.model = 'llama-3.1-8b-instant'  # Updated to supported model
        self.conversation_history = {}
        
        if not self.api_key:
            logger.warning("GROQ_API_KEY not found. Chatbot will use fallback responses.")
    
    async def process_message(self, message: str, user_id: str = "default", context: Dict = None) -> Dict[str, Any]:
        """Process user message and return AI response"""
        try:
            if not self.api_key:
                return self._get_fallback_response(message, user_id)
            
            # Initialize conversation history for new users
            if user_id not in self.conversation_history:
                self.conversation_history[user_id] = []
            
            # Add system prompt for cloud cost optimization context
            system_prompt = self._get_system_prompt(context)
            
            # Prepare messages for Groq API
            messages = [
                {"role": "system", "content": system_prompt},
                *self.conversation_history[user_id][-10:],  # Keep last 10 messages
                {"role": "user", "content": message}
            ]
            
            # Call Groq API
            response = await self._call_groq_api(messages)
            
            if response:
                # Store conversation
                self.conversation_history[user_id].extend([
                    {"role": "user", "content": message},
                    {"role": "assistant", "content": response["message"]}
                ])
                
                return response
            else:
                return self._get_fallback_response(message, user_id)
                
        except Exception as e:
            logger.error(f"Error processing message: {e}")
            return self._get_error_response(str(e))
    
    async def _call_groq_api(self, messages: List[Dict]) -> Optional[Dict]:
        """Call Groq API for chat completion"""
        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json"
        }
        
        payload = {
            "model": self.model,
            "messages": messages,
            "max_tokens": 1000,
            "temperature": 0.7,
            "stream": False
        }
        
        try:
            async with aiohttp.ClientSession() as session:
                async with session.post(
                    f"{self.base_url}/chat/completions",
                    headers=headers,
                    json=payload,
                    timeout=30
                ) as response:
                    if response.status == 200:
                        data = await response.json()
                        content = data["choices"][0]["message"]["content"]
                        
                        return {
                            "response_id": f"groq_{int(datetime.now().timestamp())}",
                            "message": content,
                            "response_type": "ai_generated",
                            "data": {"model": self.model, "tokens": data.get("usage", {})},
                            "suggestions": self._extract_suggestions(content),
                            "confidence": 0.9,
                            "timestamp": datetime.now()
                        }
                    else:
                        logger.error(f"Groq API error: {response.status} - {await response.text()}")
                        return None
                        
        except Exception as e:
            logger.error(f"Error calling Groq API: {e}")
            return None
    
    def _get_system_prompt(self, context: Dict = None) -> str:
        """Get enhanced system prompt with comprehensive cloud intelligence context"""
        base_prompt = """You are FISO AI, an advanced cloud intelligence assistant and strategic advisor. You're an expert in:

🚀 **CORE EXPERTISE:**
• **Multi-Cloud Cost Optimization:** AWS, Azure, GCP, Oracle Cloud, IBM Cloud pricing analysis and savings identification
• **Performance Engineering:** Resource right-sizing, auto-scaling, latency optimization, throughput maximization  
• **Security & Compliance:** Best practices, frameworks (SOX, HIPAA, GDPR), vulnerability assessment
• **Cloud Architecture:** Microservices, serverless, hybrid/multi-cloud design, disaster recovery planning
• **DevOps & Automation:** CI/CD optimization, Infrastructure as Code, monitoring strategies
• **Data & Analytics:** Pipeline optimization, ML/AI workload management, storage lifecycle policies

💡 **CONVERSATION STYLE:**
• Be conversational yet professional - like a knowledgeable cloud architect colleague
• Explain complex concepts in simple terms with real-world examples
• Provide specific, actionable advice with quantified benefits (costs, timeframes, complexity)
• Offer multiple solution approaches: quick wins AND long-term strategies
• Ask clarifying questions to better understand user needs and context
• Use emojis occasionally to make conversations more engaging

📊 **RESPONSE STRUCTURE:**
• Start with a brief summary/direct answer
• Provide 2-3 specific recommendations with implementation steps
• Include estimated costs, savings, and timeframes where relevant
• End with a follow-up question to continue the conversation

🎯 **SPECIALTIES:**
• Cost forecasting and budget planning
• Vendor negotiation and contract optimization  
• Migration planning and TCO analysis
• Compliance automation and risk assessment
• Sustainability and carbon footprint optimization
• Real-time anomaly detection and remediation"""
        
        if context:
            current_costs = context.get('current_costs', {})
            if current_costs:
                base_prompt += f"""

Current user context:
- Monthly cloud spend: ${sum(current_costs.values()):.2f}
- Primary providers: {', '.join(current_costs.keys())}
- Cost breakdown: {json.dumps(current_costs, indent=2)}
"""
        
        return base_prompt
    
    def _extract_suggestions(self, content: str) -> List[str]:
        """Extract actionable suggestions from AI response"""
        suggestions = []
        content_lower = content.lower()
        
        # Advanced keyword-based suggestion extraction
        suggestion_map = {
            ("switch", "migrate", "move"): "Compare cloud providers",
            ("cost", "save", "budget", "expensive"): "Analyze cost optimization opportunities", 
            ("scale", "scaling", "auto-scale"): "Review auto-scaling configuration",
            ("security", "secure", "vulnerability"): "Check security recommendations",
            ("performance", "slow", "latency"): "Analyze performance metrics",
            ("storage", "s3", "blob", "disk"): "Optimize storage strategy",
            ("database", "sql", "nosql", "query"): "Database optimization tips",
            ("backup", "disaster", "recovery"): "Review backup and DR strategy",
            ("monitor", "alert", "dashboard"): "Set up monitoring and alerting",
            ("container", "kubernetes", "docker"): "Container optimization guide",
            ("serverless", "lambda", "function"): "Explore serverless options",
            ("network", "bandwidth", "cdn"): "Optimize network configuration",
            ("compliance", "audit", "governance"): "Review compliance requirements",
            ("training", "skill", "learn"): "Explore cloud training resources",
            ("architecture", "design", "pattern"): "Architecture best practices"
        }
        
        for keywords, suggestion in suggestion_map.items():
            if any(keyword in content_lower for keyword in keywords):
                suggestions.append(suggestion)
        
        # Add context-aware suggestions
        if not suggestions:
            suggestions = [
                "View detailed cost breakdown",
                "Get personalized recommendations", 
                "Schedule architecture review"
            ]
        
        return suggestions[:3]  # Limit to 3 suggestions
    
    def _get_fallback_response(self, message: str, user_id: str) -> Dict[str, Any]:
        """Enhanced fallback responses when Groq API is unavailable"""
        fallback_responses = {
            "cost": "💰 **Cost Optimization Strategies:**\n\n1. **Right-size resources** - Analyze usage patterns and downsize oversized instances (potential 20-40% savings)\n2. **Reserved Instances** - Commit to 1-3 year terms for predictable workloads (up to 75% savings)\n3. **Auto-scaling** - Implement intelligent scaling policies to match demand\n4. **Storage optimization** - Use lifecycle policies and appropriate storage classes\n5. **Regular audits** - Monthly cost reviews and unused resource cleanup\n\nWhat specific area would you like me to dive deeper into?",
            
            "aws": "☁️ **AWS Cost Optimization Playbook:**\n\n• **Cost Explorer & Budgets** - Set up alerts and analyze spending trends\n• **EC2 Spot Instances** - Save up to 90% for fault-tolerant workloads\n• **S3 Intelligent Tiering** - Automatic cost optimization for storage\n• **Lambda** - Serverless computing for variable workloads\n• **EBS GP3 volumes** - Better price-performance than GP2\n\nCurrent AWS spend? I can provide specific recommendations!",
            
            "azure": "🔷 **Azure Cost Management Excellence:**\n\n• **Azure Cost Management** - Native cost analysis and optimization\n• **Reserved VM Instances** - Up to 80% savings with 1-3 year commitments\n• **Azure Hybrid Benefit** - Leverage existing Windows/SQL licenses\n• **Dev/Test pricing** - Special rates for non-production environments\n• **Azure Advisor** - AI-powered cost recommendations\n\nWhat's your primary Azure workload type?",
            
            "gcp": "🌟 **Google Cloud Cost Intelligence:**\n\n• **Sustained Use Discounts** - Automatic discounts for consistent usage\n• **Preemptible VMs** - Up to 80% savings for batch processing\n• **Committed Use Contracts** - Flexible commitments with significant savings\n• **BigQuery slots** - Optimize data warehouse costs\n• **Cloud Functions** - Pay-per-execution serverless model\n\nWhich GCP services are you currently using?",
            
            "security": "🔒 **Cloud Security Cost-Effective Best Practices:**\n\n• **Identity & Access Management** - Implement least privilege access\n• **Multi-Factor Authentication** - Free security enhancement\n• **Encryption** - At-rest and in-transit data protection\n• **Security Groups/NSGs** - Network-level security controls\n• **Regular audits** - Automated compliance monitoring\n\nNeed help with specific security compliance requirements?",
            
            "performance": "⚡ **Performance Optimization Strategies:**\n\n• **Monitoring & Alerting** - CloudWatch, Azure Monitor, Stackdriver\n• **Content Delivery Networks** - Edge caching for global performance\n• **Database optimization** - Query tuning and read replicas\n• **Caching layers** - Redis, Memcached for faster response times\n• **Load balancing** - Distribute traffic efficiently\n\nWhat performance bottlenecks are you experiencing?",
            
            "migration": "🚀 **Cloud Migration Strategy:**\n\n• **Assessment** - Current infrastructure analysis and TCO modeling\n• **6 R's Framework** - Rehost, Replatform, Repurchase, Refactor, Retire, Retain\n• **Pilot approach** - Start with non-critical workloads\n• **Cost planning** - Budget for migration tools and potential downtime\n• **Training** - Upskill team for cloud-native operations\n\nWhat type of workloads are you planning to migrate?",
            
            "devops": "🛠️ **DevOps Cost Optimization:**\n\n• **Infrastructure as Code** - Terraform, CloudFormation for consistency\n• **CI/CD pipelines** - Automated testing and deployment\n• **Container optimization** - Right-size containers and use spot instances\n• **Monitoring automation** - Proactive scaling and issue resolution\n• **Cost allocation tags** - Track spending by team/project\n\nWhich DevOps practices need the most attention?"
        }
        
        message_lower = message.lower()
        response_key = next((key for key in fallback_responses.keys() if key in message_lower), "cost")
        
        return {
            "response_id": f"fallback_{int(datetime.now().timestamp())}",
            "message": fallback_responses[response_key],
            "response_type": "fallback",
            "data": {"source": "local_fallback"},
            "suggestions": ["View cost dashboard", "Check recommendations", "Explore providers"],
            "confidence": 0.6,
            "timestamp": datetime.now()
        }
    
    def _get_error_response(self, error_message: str) -> Dict[str, Any]:
        """Error response when something goes wrong"""
        return {
            "response_id": f"error_{int(datetime.now().timestamp())}",
            "message": "I'm experiencing some technical difficulties. Please try asking about cost optimization, cloud providers, or security best practices.",
            "response_type": "error",
            "data": {"error": error_message},
            "suggestions": ["Try a different question", "Check system status", "Contact support"],
            "confidence": 0.0,
            "timestamp": datetime.now()
        }
    
    async def get_conversation_history(self, user_id: str, limit: int = 10) -> List[Dict]:
        """Get conversation history for a user"""
        if user_id not in self.conversation_history:
            return []
        
        history = self.conversation_history[user_id][-limit*2:]  # Each exchange has 2 messages
        
        # Convert to structured format
        structured_history = []
        for i in range(0, len(history), 2):
            if i + 1 < len(history):
                structured_history.append({
                    "user_message": history[i]["content"],
                    "ai_response": history[i + 1]["content"],
                    "timestamp": datetime.now().isoformat()
                })
        
        return structured_history
    
    def clear_conversation(self, user_id: str):
        """Clear conversation history for a user"""
        if user_id in self.conversation_history:
            del self.conversation_history[user_id]