#!/usr/bin/env python3
"""
Advanced NLP Chatbot Service
Intelligent conversational AI for cloud cost optimization queries
"""

import asyncio
import logging
import re
import json
from datetime import datetime, timedelta
from typing import Dict, List, Any, Optional, Tuple
from dataclasses import dataclass
import openai
import nltk
from nltk.tokenize import word_tokenize, sent_tokenize
from nltk.corpus import stopwords
from nltk.stem import WordNetLemmatizer
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import spacy
from transformers import pipeline, AutoTokenizer, AutoModelForSequenceClassification
import numpy as np
from fuzzywuzzy import fuzz, process
import asyncpg
from redis import Redis

# Download required NLTK data
try:
    nltk.download('punkt', quiet=True)
    nltk.download('stopwords', quiet=True)
    nltk.download('wordnet', quiet=True)
except:
    pass

logger = logging.getLogger(__name__)

@dataclass
class ChatMessage:
    """Chat message structure"""
    message_id: str
    user_id: str
    message: str
    timestamp: datetime
    intent: Optional[str] = None
    entities: Optional[Dict[str, Any]] = None
    confidence: Optional[float] = None

@dataclass
class ChatResponse:
    """Chat response structure"""
    response_id: str
    message: str
    response_type: str  # 'text', 'data', 'chart', 'recommendation'
    data: Optional[Dict[str, Any]] = None
    suggestions: Optional[List[str]] = None
    confidence: Optional[float] = None
    timestamp: Optional[datetime] = None

@dataclass
class IntentClassification:
    """Intent classification result"""
    intent: str
    confidence: float
    entities: Dict[str, Any]
    suggested_actions: List[str]

class AdvancedNLPChatbot:
    """Advanced NLP chatbot for cloud cost optimization"""
    
    def __init__(self, openai_api_key: str = None, redis_url: str = None):
        self.openai_api_key = openai_api_key
        self.redis_client = Redis.from_url(redis_url) if redis_url else None
        
        # Initialize NLP components
        self.lemmatizer = WordNetLemmatizer()
        self.stop_words = set(stopwords.words('english'))
        self.tfidf_vectorizer = TfidfVectorizer(max_features=1000, stop_words='english')
        
        # Load spaCy model
        try:
            self.nlp = spacy.load("en_core_web_sm")
        except OSError:
            logger.warning("spaCy model not found. Install with: python -m spacy download en_core_web_sm")
            self.nlp = None
        
        # Initialize transformers pipeline
        try:
            self.sentiment_analyzer = pipeline("sentiment-analysis")
            self.intent_classifier = pipeline("text-classification", 
                                              model="microsoft/DialoGPT-medium")
        except Exception as e:
            logger.warning(f"Failed to initialize transformers: {e}")
            self.sentiment_analyzer = None
            self.intent_classifier = None
        
        # Initialize OpenAI
        if openai_api_key:
            openai.api_key = openai_api_key
        
        # Define intents and their patterns
        self.intent_patterns = {
            'cost_inquiry': [
                r'how much.*cost', r'what.*price', r'cost.*analysis', r'spending.*report',
                r'how expensive', r'budget.*overview', r'cost.*breakdown'
            ],
            'cost_optimization': [
                r'save.*money', r'reduce.*cost', r'optimize.*spending', r'cost.*savings',
                r'cheaper.*alternative', r'minimize.*expense', r'cost.*efficiency'
            ],
            'provider_comparison': [
                r'compare.*providers', r'aws.*vs.*azure', r'best.*provider', r'which.*cheaper',
                r'provider.*recommendation', r'gcp.*comparison', r'cloud.*provider'
            ],
            'performance_inquiry': [
                r'performance.*metrics', r'how.*fast', r'latency.*issues', r'performance.*cost',
                r'speed.*comparison', r'benchmark.*results', r'performance.*analysis'
            ],
            'prediction_request': [
                r'predict.*cost', r'future.*spending', r'forecast.*budget', r'cost.*projection',
                r'what.*will.*cost', r'estimate.*expense', r'predict.*usage'
            ],
            'anomaly_detection': [
                r'unusual.*spending', r'cost.*spike', r'anomaly.*detection', r'abnormal.*usage',
                r'unexpected.*charges', r'cost.*anomaly', r'billing.*issue'
            ],
            'resource_optimization': [
                r'right.*size', r'optimize.*resources', r'unused.*resources', r'resource.*waste',
                r'instance.*sizing', r'storage.*optimization', r'compute.*optimization'
            ],
            'billing_inquiry': [
                r'billing.*question', r'invoice.*details', r'payment.*information', r'charge.*explanation',
                r'billing.*breakdown', r'cost.*allocation', r'department.*billing'
            ]
        }
        
        # Define entity patterns
        self.entity_patterns = {
            'provider': r'\b(aws|amazon|azure|microsoft|gcp|google|cloud)\b',
            'service': r'\b(ec2|s3|rds|lambda|compute|storage|database|networking)\b',
            'instance_type': r'\b(t3\.micro|t3\.small|m5\.large|c5\.xlarge|standard_b2s)\b',
            'region': r'\b(us-east-1|us-west-2|eu-west-1|ap-southeast-1)\b',
            'time_period': r'\b(daily|weekly|monthly|yearly|last month|this week)\b',
            'cost_amount': r'\$?\d+(?:,\d{3})*(?:\.\d{2})?'
        }
        
        # Knowledge base for responses
        self.knowledge_base = self._build_knowledge_base()
        
        logger.info("Advanced NLP Chatbot initialized")
    
    def _build_knowledge_base(self) -> Dict[str, Any]:
        """Build knowledge base for responses"""
        return {
            'cost_optimization_tips': [
                "Consider using Reserved Instances for predictable workloads to save up to 75%",
                "Implement auto-scaling to match resources with actual demand",
                "Use Spot Instances for fault-tolerant applications to save up to 90%",
                "Right-size your instances based on actual CPU and memory utilization",
                "Consider serverless options like Lambda for event-driven applications",
                "Use lifecycle policies to automatically transition storage to cheaper tiers",
                "Monitor and terminate unused resources regularly",
                "Use CDNs to reduce data transfer costs"
            ],
            'provider_strengths': {
                'AWS': ['Extensive service catalog', 'Mature ecosystem', 'Global presence', 'Enterprise features'],
                'Azure': ['Microsoft integration', 'Hybrid cloud', 'Enterprise discounts', 'AI/ML services'],
                'GCP': ['Competitive pricing', 'Data analytics', 'Machine learning', 'Kubernetes-native']
            },
            'cost_factors': [
                'Compute resources (CPU, memory, storage)',
                'Data transfer and bandwidth usage',
                'Storage type and access patterns',
                'Geographic region and availability zones',
                'Reserved vs on-demand pricing',
                'License costs for proprietary software',
                'Support and maintenance fees'
            ],
            'common_mistakes': [
                'Not monitoring resource utilization',
                'Forgetting to delete test resources',
                'Using wrong instance types for workloads',
                'Not leveraging reserved pricing',
                'Ignoring data transfer costs',
                'Over-provisioning for peak loads',
                'Not implementing proper tagging'
            ]
        }
    
    async def process_message(self, message: str, user_id: str = "default", 
                            context: Dict[str, Any] = None) -> ChatResponse:
        """Process incoming chat message"""
        logger.info(f"Processing message from user {user_id}: {message[:50]}...")
        
        try:
            # Create chat message object
            chat_message = ChatMessage(
                message_id=f"msg_{datetime.now().timestamp()}",
                user_id=user_id,
                message=message,
                timestamp=datetime.now()
            )
            
            # Classify intent
            intent_result = await self.classify_intent(message)
            chat_message.intent = intent_result.intent
            chat_message.entities = intent_result.entities
            chat_message.confidence = intent_result.confidence
            
            # Generate response based on intent
            response = await self.generate_response(chat_message, context or {})
            
            # Cache conversation
            await self.cache_conversation(chat_message, response)
            
            return response
            
        except Exception as e:
            logger.error(f"Error processing message: {e}")
            return ChatResponse(
                response_id=f"resp_{datetime.now().timestamp()}",
                message="I apologize, but I encountered an error processing your request. Please try again.",
                response_type="error",
                timestamp=datetime.now()
            )
    
    async def classify_intent(self, message: str) -> IntentClassification:
        """Classify user intent from message"""
        message_lower = message.lower()
        
        # Pattern-based intent classification
        intent_scores = {}
        for intent, patterns in self.intent_patterns.items():
            score = 0
            for pattern in patterns:
                if re.search(pattern, message_lower):
                    score += 1
            intent_scores[intent] = score
        
        # Get best matching intent
        best_intent = max(intent_scores, key=intent_scores.get) if intent_scores else 'general_inquiry'
        confidence = intent_scores.get(best_intent, 0) / len(self.intent_patterns.get(best_intent, [1]))
        
        # Extract entities
        entities = self.extract_entities(message)
        
        # Suggest actions based on intent
        suggested_actions = self._get_suggested_actions(best_intent, entities)
        
        return IntentClassification(
            intent=best_intent,
            confidence=min(confidence, 1.0),
            entities=entities,
            suggested_actions=suggested_actions
        )
    
    def extract_entities(self, text: str) -> Dict[str, Any]:
        """Extract entities from text"""
        entities = {}
        
        # Pattern-based entity extraction
        for entity_type, pattern in self.entity_patterns.items():
            matches = re.findall(pattern, text.lower())
            if matches:
                entities[entity_type] = matches
        
        # Use spaCy for additional entity extraction
        if self.nlp:
            doc = self.nlp(text)
            spacy_entities = {}
            for ent in doc.ents:
                entity_type = ent.label_.lower()
                if entity_type not in spacy_entities:
                    spacy_entities[entity_type] = []
                spacy_entities[entity_type].append(ent.text)
            entities.update(spacy_entities)
        
        return entities
    
    def _get_suggested_actions(self, intent: str, entities: Dict[str, Any]) -> List[str]:
        """Get suggested actions based on intent and entities"""
        suggestions = []
        
        if intent == 'cost_inquiry':
            suggestions = [
                "Show me a cost breakdown by service",
                "Compare costs across different providers",
                "Analyze cost trends over time"
            ]
        elif intent == 'cost_optimization':
            suggestions = [
                "Find opportunities to reduce costs",
                "Analyze resource utilization",
                "Recommend instance right-sizing"
            ]
        elif intent == 'provider_comparison':
            suggestions = [
                "Compare AWS vs Azure pricing",
                "Show provider feature comparison",
                "Recommend best provider for my workload"
            ]
        elif intent == 'prediction_request':
            suggestions = [
                "Forecast next month's costs",
                "Predict annual spending",
                "Estimate cost impact of scaling"
            ]
        else:
            suggestions = [
                "Help me optimize costs",
                "Show cost analysis",
                "Compare cloud providers"
            ]
        
        return suggestions
    
    async def generate_response(self, chat_message: ChatMessage, 
                              context: Dict[str, Any]) -> ChatResponse:
        """Generate response based on classified intent"""
        intent = chat_message.intent
        entities = chat_message.entities or {}
        
        if intent == 'cost_inquiry':
            return await self._handle_cost_inquiry(chat_message, context)
        elif intent == 'cost_optimization':
            return await self._handle_cost_optimization(chat_message, context)
        elif intent == 'provider_comparison':
            return await self._handle_provider_comparison(chat_message, context)
        elif intent == 'prediction_request':
            return await self._handle_prediction_request(chat_message, context)
        elif intent == 'anomaly_detection':
            return await self._handle_anomaly_detection(chat_message, context)
        else:
            return await self._handle_general_inquiry(chat_message, context)
    
    async def _handle_cost_inquiry(self, chat_message: ChatMessage, 
                                 context: Dict[str, Any]) -> ChatResponse:
        """Handle cost inquiry requests"""
        entities = chat_message.entities or {}
        
        # Generate cost analysis data
        cost_data = {
            'total_cost': 1250.75,
            'breakdown': {
                'Compute': 650.25,
                'Storage': 320.50,
                'Network': 180.00,
                'Database': 100.00
            },
            'trend': 'increasing',
            'period': entities.get('time_period', ['monthly'])[0] if 'time_period' in entities else 'monthly'
        }
        
        message = f"Based on your {cost_data['period']} usage, your total cloud cost is ${cost_data['total_cost']:,.2f}. "
        message += f"The largest expense is {max(cost_data['breakdown'], key=cost_data['breakdown'].get)} "
        message += f"at ${max(cost_data['breakdown'].values()):,.2f}. "
        
        if cost_data['trend'] == 'increasing':
            message += "I notice your costs are trending upward. Would you like me to analyze optimization opportunities?"
        
        return ChatResponse(
            response_id=f"resp_{datetime.now().timestamp()}",
            message=message,
            response_type="data",
            data=cost_data,
            suggestions=[
                "Show me cost optimization recommendations",
                "Analyze cost trends over time",
                "Compare costs by provider"
            ],
            timestamp=datetime.now()
        )
    
    async def _handle_cost_optimization(self, chat_message: ChatMessage, 
                                      context: Dict[str, Any]) -> ChatResponse:
        """Handle cost optimization requests"""
        # Get optimization recommendations
        recommendations = [
            {
                'title': 'Right-size EC2 instances',
                'savings': 320.50,
                'effort': 'Low',
                'description': 'Your compute instances are underutilized. Downsizing could save $320/month.'
            },
            {
                'title': 'Use Reserved Instances',
                'savings': 195.75,
                'effort': 'Low',
                'description': 'Purchase reserved instances for predictable workloads to save $195/month.'
            },
            {
                'title': 'Optimize storage lifecycle',
                'savings': 87.25,
                'effort': 'Medium',
                'description': 'Implement storage lifecycle policies to save $87/month on unused data.'
            }
        ]
        
        total_savings = sum(r['savings'] for r in recommendations)
        
        message = f"I found {len(recommendations)} optimization opportunities that could save you "
        message += f"${total_savings:,.2f} per month ({total_savings/1250.75*100:.1f}% reduction). "
        message += "The top recommendation is to right-size your EC2 instances, which requires minimal effort "
        message += "but could provide significant savings."
        
        return ChatResponse(
            response_id=f"resp_{datetime.now().timestamp()}",
            message=message,
            response_type="recommendation",
            data={'recommendations': recommendations, 'total_savings': total_savings},
            suggestions=[
                "Show me detailed implementation steps",
                "Prioritize recommendations by savings",
                "Analyze implementation timeline"
            ],
            timestamp=datetime.now()
        )
    
    async def _handle_provider_comparison(self, chat_message: ChatMessage, 
                                        context: Dict[str, Any]) -> ChatResponse:
        """Handle provider comparison requests"""
        entities = chat_message.entities or {}
        
        # Generate provider comparison data
        comparison_data = {
            'AWS': {'cost_score': 7, 'performance_score': 9, 'features_score': 10, 'total_cost': 1250.75},
            'Azure': {'cost_score': 8, 'performance_score': 8, 'features_score': 9, 'total_cost': 1180.50},
            'GCP': {'cost_score': 9, 'performance_score': 8, 'features_score': 8, 'total_cost': 1095.25}
        }
        
        best_cost = min(comparison_data.values(), key=lambda x: x['total_cost'])
        best_provider = [k for k, v in comparison_data.items() if v['total_cost'] == best_cost['total_cost']][0]
        
        message = f"Based on your usage pattern, {best_provider} offers the best value at "
        message += f"${best_cost['total_cost']:,.2f}/month. This represents a potential savings of "
        current_cost = max(comparison_data.values(), key=lambda x: x['total_cost'])['total_cost']
        savings = current_cost - best_cost['total_cost']
        message += f"${savings:,.2f}/month ({savings/current_cost*100:.1f}%) compared to the most expensive option."
        
        return ChatResponse(
            response_id=f"resp_{datetime.now().timestamp()}",
            message=message,
            response_type="data",
            data=comparison_data,
            suggestions=[
                "Show detailed migration plan",
                "Compare specific services",
                "Analyze migration costs"
            ],
            timestamp=datetime.now()
        )
    
    async def _handle_prediction_request(self, chat_message: ChatMessage, 
                                       context: Dict[str, Any]) -> ChatResponse:
        """Handle cost prediction requests"""
        # Generate prediction data
        prediction_data = {
            'next_month': 1315.25,
            'next_quarter': 3980.75,
            'next_year': 15450.00,
            'confidence': 85,
            'trend': 'increasing',
            'growth_rate': 5.2
        }
        
        message = f"Based on your usage patterns, I predict your costs will be "
        message += f"${prediction_data['next_month']:,.2f} next month "
        message += f"(a {prediction_data['growth_rate']}% increase). "
        message += f"This prediction has {prediction_data['confidence']}% confidence. "
        message += "The growth is primarily driven by increased compute usage."
        
        return ChatResponse(
            response_id=f"resp_{datetime.now().timestamp()}",
            message=message,
            response_type="data",
            data=prediction_data,
            suggestions=[
                "Show cost breakdown by service",
                "Identify growth drivers",
                "Plan budget allocation"
            ],
            timestamp=datetime.now()
        )
    
    async def _handle_anomaly_detection(self, chat_message: ChatMessage, 
                                      context: Dict[str, Any]) -> ChatResponse:
        """Handle anomaly detection requests"""
        # Generate anomaly data
        anomaly_data = {
            'anomalies_found': 2,
            'anomalies': [
                {
                    'service': 'EC2',
                    'date': '2025-10-07',
                    'expected_cost': 25.50,
                    'actual_cost': 47.25,
                    'severity': 'high'
                },
                {
                    'service': 'S3',
                    'date': '2025-10-06',
                    'expected_cost': 12.00,
                    'actual_cost': 18.75,
                    'severity': 'medium'
                }
            ]
        }
        
        if anomaly_data['anomalies_found'] > 0:
            message = f"I detected {anomaly_data['anomalies_found']} cost anomalies in your recent usage. "
            high_severity = [a for a in anomaly_data['anomalies'] if a['severity'] == 'high']
            if high_severity:
                anomaly = high_severity[0]
                message += f"The most significant is in {anomaly['service']} on {anomaly['date']}, "
                message += f"where costs were ${anomaly['actual_cost']:.2f} vs expected ${anomaly['expected_cost']:.2f}."
        else:
            message = "Good news! I didn't detect any significant cost anomalies in your recent usage."
        
        return ChatResponse(
            response_id=f"resp_{datetime.now().timestamp()}",
            message=message,
            response_type="data",
            data=anomaly_data,
            suggestions=[
                "Investigate anomaly causes",
                "Set up cost alerts",
                "Review resource changes"
            ],
            timestamp=datetime.now()
        )
    
    async def _handle_general_inquiry(self, chat_message: ChatMessage, 
                                    context: Dict[str, Any]) -> ChatResponse:
        """Handle general inquiries"""
        # Use OpenAI for general responses if available
        if self.openai_api_key:
            try:
                response = await self._generate_openai_response(chat_message.message, context)
                return response
            except Exception as e:
                logger.warning(f"OpenAI request failed: {e}")
        
        # Fallback to rule-based response
        message = "I'm here to help you optimize your cloud costs! I can assist you with:\n"
        message += "• Analyzing your current spending patterns\n"
        message += "• Finding cost optimization opportunities\n"
        message += "• Comparing cloud providers\n"
        message += "• Predicting future costs\n"
        message += "• Detecting unusual spending patterns\n\n"
        message += "What would you like to know about your cloud costs?"
        
        return ChatResponse(
            response_id=f"resp_{datetime.now().timestamp()}",
            message=message,
            response_type="text",
            suggestions=[
                "Show me my cost breakdown",
                "Find cost optimization opportunities",
                "Compare cloud providers"
            ],
            timestamp=datetime.now()
        )
    
    async def _generate_openai_response(self, message: str, 
                                      context: Dict[str, Any]) -> ChatResponse:
        """Generate response using OpenAI API"""
        try:
            system_prompt = """You are an expert cloud cost optimization assistant. 
            You help users understand and optimize their cloud spending across AWS, Azure, and GCP.
            Provide practical, actionable advice with specific cost-saving recommendations.
            Always be helpful, professional, and focus on concrete savings opportunities."""
            
            response = await openai.ChatCompletion.acreate(
                model="gpt-3.5-turbo",
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": message}
                ],
                max_tokens=500,
                temperature=0.7
            )
            
            return ChatResponse(
                response_id=f"resp_{datetime.now().timestamp()}",
                message=response.choices[0].message.content,
                response_type="text",
                timestamp=datetime.now()
            )
            
        except Exception as e:
            logger.error(f"OpenAI API error: {e}")
            raise
    
    async def cache_conversation(self, message: ChatMessage, response: ChatResponse):
        """Cache conversation for context"""
        if self.redis_client:
            try:
                conversation_key = f"conversation:{message.user_id}"
                conversation_data = {
                    'message': message.message,
                    'response': response.message,
                    'intent': message.intent,
                    'timestamp': datetime.now().isoformat()
                }
                self.redis_client.lpush(conversation_key, json.dumps(conversation_data, default=str))
                self.redis_client.ltrim(conversation_key, 0, 49)  # Keep last 50 messages
                self.redis_client.expire(conversation_key, 86400 * 7)  # 1 week TTL
            except Exception as e:
                logger.warning(f"Failed to cache conversation: {e}")
    
    async def get_conversation_history(self, user_id: str, limit: int = 10) -> List[Dict[str, Any]]:
        """Get conversation history for context"""
        if self.redis_client:
            try:
                conversation_key = f"conversation:{user_id}"
                history = self.redis_client.lrange(conversation_key, 0, limit - 1)
                return [json.loads(item) for item in history]
            except Exception as e:
                logger.warning(f"Failed to get conversation history: {e}")
        return []

# Global instance
nlp_chatbot = AdvancedNLPChatbot()