import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Paper,
  TextField,
  IconButton,
  Typography,
  Avatar,
  List,
  ListItem,
  Chip,
  Button,
  Divider,
  CircularProgress,
  Card,
  CardContent,
  Grid,
  Fade,
  useTheme,
  alpha,
  Tooltip
} from '@mui/material';
import {
  Send as SendIcon,
  SmartToy as BotIcon,
  Person as PersonIcon,
  Clear as ClearIcon,
  ContentCopy as CopyIcon,
  ThumbUp as ThumbUpIcon,
  ThumbDown as ThumbDownIcon,
  Refresh as RefreshIcon,
  Psychology as AIIcon,
  Cloud as CloudIcon,
  Security as SecurityIcon,
  Analytics as AnalyticsIcon,
  Code as CodeIcon,
  Settings as SettingsIcon
} from '@mui/icons-material';
import { keyframes, styled } from '@mui/material/styles';

// Animations
const typing = keyframes`
  0%, 60% { opacity: 0; }
  30% { opacity: 1; }
`;

const fadeInUp = keyframes`
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
`;

// Styled Components
const ChatContainer = styled(Paper)(({ theme }) => ({
  height: '80vh',
  display: 'flex',
  flexDirection: 'column',
  background: theme.palette.mode === 'dark' 
    ? `linear-gradient(135deg, ${alpha(theme.palette.background.paper, 0.95)} 0%, ${alpha(theme.palette.primary.dark, 0.1)} 100%)`
    : `linear-gradient(135deg, ${alpha(theme.palette.background.paper, 0.95)} 0%, ${alpha(theme.palette.primary.light, 0.1)} 100%)`,
  backdropFilter: 'blur(10px)',
  border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
  borderRadius: 16,
  overflow: 'hidden'
}));

const MessageBubble = styled(Box)(({ theme, isuser }) => ({
  maxWidth: '70%',
  padding: theme.spacing(1.5, 2),
  borderRadius: isuser ? '20px 20px 4px 20px' : '20px 20px 20px 4px',
  background: isuser 
    ? `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`
    : theme.palette.mode === 'dark'
      ? alpha(theme.palette.background.paper, 0.8)
      : alpha(theme.palette.grey[100], 0.8),
  color: isuser ? theme.palette.primary.contrastText : theme.palette.text.primary,
  alignSelf: isuser ? 'flex-end' : 'flex-start',
  animation: `${fadeInUp} 0.3s ease-out`,
  backdropFilter: 'blur(5px)',
  border: isuser ? 'none' : `1px solid ${alpha(theme.palette.divider, 0.1)}`,
  boxShadow: isuser 
    ? `0 4px 12px ${alpha(theme.palette.primary.main, 0.3)}`
    : `0 2px 8px ${alpha(theme.palette.common.black, 0.1)}`
}));

const TypingIndicator = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  padding: theme.spacing(1, 2),
  '& .dot': {
    height: 8,
    width: 8,
    borderRadius: '50%',
    backgroundColor: theme.palette.text.secondary,
    margin: '0 2px',
    animation: `${typing} 1.4s infinite`,
    '&:nth-of-type(2)': { animationDelay: '0.2s' },
    '&:nth-of-type(3)': { animationDelay: '0.4s' }
  }
}));

const QuickActionChip = styled(Chip)(({ theme }) => ({
  margin: theme.spacing(0.5),
  background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.1)}, ${alpha(theme.palette.secondary.main, 0.1)})`,
  border: `1px solid ${alpha(theme.palette.primary.main, 0.3)}`,
  '&:hover': {
    background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.2)}, ${alpha(theme.palette.secondary.main, 0.2)})`,
    transform: 'translateY(-2px)',
    boxShadow: `0 4px 12px ${alpha(theme.palette.primary.main, 0.3)}`
  },
  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
}));

function AdvancedAIChatbot() {
  const theme = useTheme();
  const [messages, setMessages] = useState([
    {
      id: 1,
      text: "👋 Hello! I'm Atharman AI, your intelligent cloud operations assistant. I can help you with:\n\n🔍 **Cloud Cost Analysis** - Optimize your spending\n📊 **Performance Monitoring** - Track system metrics\n🛡️ **Security Insights** - Identify vulnerabilities\n⚡ **Infrastructure Management** - Scale resources\n🤖 **AI Recommendations** - Smart optimizations\n\nWhat would you like to explore today?",
      isUser: false,
      timestamp: new Date(),
      type: 'welcome'
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [conversationContext, setConversationContext] = useState([]);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const quickActions = [
    { label: '💰 Cost Analysis', icon: <AnalyticsIcon />, query: 'Analyze my current cloud costs and suggest optimizations' },
    { label: '🔒 Security Audit', icon: <SecurityIcon />, query: 'Perform a security audit of my infrastructure' },
    { label: '📈 Performance Report', icon: <CloudIcon />, query: 'Generate a performance report for my services' },
    { label: '🤖 AI Insights', icon: <AIIcon />, query: 'Show me AI-powered insights and recommendations' },
    { label: '⚙️ Auto-Scale Setup', icon: <SettingsIcon />, query: 'Help me configure auto-scaling for my resources' },
    { label: '📱 Code Generation', icon: <CodeIcon />, query: 'Generate infrastructure code snippets' }
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const generateAIResponse = async (userMessage, context) => {
    // Simulate AI processing delay
    await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 2000));

    // Enhanced AI response generation based on context
    const responses = {
      cost: {
        keywords: ['cost', 'money', 'budget', 'expense', 'billing', 'optimize', 'save'],
        responses: [
          "💰 **Cost Analysis Complete!**\n\nI've analyzed your cloud spending patterns:\n\n📊 **Current Trends:**\n• 23% overspend on compute resources\n• Storage costs increased 15% this month\n• Network transfer fees are above optimal\n\n💡 **Recommendations:**\n• Implement auto-scaling to reduce idle compute by ~30%\n• Move cold data to cheaper storage tiers (save $1,200/month)\n• Optimize data transfer routes (save $800/month)\n\n🎯 **Potential Savings:** $2,000/month",
          "💸 **Smart Cost Optimization**\n\nBased on your usage patterns, I've identified several opportunities:\n\n🔍 **Analysis Results:**\n• Reserved instances could save 40% on EC2 costs\n• Unused resources detected: 5 idle instances\n• Over-provisioned RDS instances found\n\n⚡ **Quick Actions:**\n• Purchase reserved instances for steady workloads\n• Terminate or downsize idle resources\n• Enable cost budgets and alerts\n\n📈 **ROI:** Implementation could save $3,500/month"
        ]
      },
      security: {
        keywords: ['security', 'secure', 'vulnerability', 'threat', 'audit', 'compliance'],
        responses: [
          "🛡️ **Security Audit Report**\n\nI've scanned your infrastructure for vulnerabilities:\n\n🔴 **Critical Issues:**\n• 3 unpatched systems detected\n• SSH keys with excessive permissions\n• Unencrypted data transmission found\n\n🟡 **Medium Priority:**\n• Outdated SSL certificates (2 services)\n• Missing multi-factor authentication\n• Weak password policies detected\n\n✅ **Recommended Actions:**\n• Apply security patches immediately\n• Rotate SSH keys and limit access\n• Enable encryption in transit",
          "🔒 **Advanced Security Analysis**\n\nComprehensive security posture assessment:\n\n📋 **Compliance Status:**\n• SOC 2: 85% compliant\n• GDPR: 92% compliant\n• ISO 27001: 78% compliant\n\n🚨 **Threat Detection:**\n• 12 suspicious login attempts blocked\n• 3 potential data exfiltration patterns\n• Network anomalies in region us-east-1\n\n🛠️ **Immediate Actions:**\n• Update IAM policies\n• Enable CloudTrail logging\n• Deploy Web Application Firewall"
        ]
      },
      performance: {
        keywords: ['performance', 'speed', 'latency', 'response', 'monitoring', 'metrics'],
        responses: [
          "📈 **Performance Analysis**\n\nReal-time system performance insights:\n\n⚡ **Current Metrics:**\n• Average response time: 245ms\n• CPU utilization: 67% peak\n• Memory usage: 78% average\n• Network throughput: 1.2 Gbps\n\n🎯 **Optimization Opportunities:**\n• Database queries can be optimized (30% faster)\n• CDN implementation could reduce latency by 40%\n• Auto-scaling thresholds need adjustment\n\n📊 **Performance Score:** 8.2/10",
          "🚀 **System Performance Report**\n\nDetailed performance analysis complete:\n\n📋 **Service Health:**\n• Web services: 99.97% uptime\n• Database: 99.94% availability\n• API endpoints: 245ms avg response\n\n⚠️ **Bottlenecks Identified:**\n• Database connection pool exhaustion\n• Memory leaks in service-auth\n• Disk I/O contention on DB server\n\n🔧 **Optimization Plan:**\n• Increase connection pool size\n• Deploy memory profiling\n• Migrate to SSD storage"
        ]
      },
      ai: {
        keywords: ['ai', 'artificial', 'intelligence', 'machine', 'learning', 'ml', 'insights', 'recommendations'],
        responses: [
          "🤖 **AI-Powered Insights**\n\nMachine learning analysis of your infrastructure:\n\n🧠 **Predictive Analytics:**\n• 94% confidence: Traffic spike expected next week\n• Resource demand will increase 35% by month-end\n• Cost optimization potential: $4,200/month\n\n📊 **Pattern Recognition:**\n• Usage patterns suggest switching to spot instances\n• Workload seasonality detected (22% variance)\n• Anomalous behavior in 3 microservices\n\n💡 **Smart Recommendations:**\n• Pre-scale resources for predicted demand\n• Implement predictive auto-scaling\n• Deploy anomaly detection alerts",
          "🧠 **Advanced AI Analysis**\n\nDeep learning insights from your data:\n\n🔮 **Predictions:**\n• Next system failure: 87% unlikely in 30 days\n• Cost trajectory: +12% without optimization\n• Performance degradation risk: Medium\n\n🎯 **ML Recommendations:**\n• Implement reinforcement learning for auto-scaling\n• Deploy neural network for fraud detection\n• Use NLP for log analysis and alerting\n\n⚡ **Auto-Optimization:**\n• Dynamic resource allocation: ENABLED\n• Intelligent load balancing: ACTIVE\n• Predictive maintenance: CONFIGURED"
        ]
      },
      general: [
        "I understand you're looking for assistance. Could you be more specific about what you'd like help with? I can provide insights on:\n\n• Cloud cost optimization and analysis\n• Infrastructure performance monitoring\n• Security audits and compliance\n• AI-powered recommendations\n• Resource scaling and management\n• Code generation and automation\n\nWhat area interests you most?",
        "Thanks for reaching out! I'm here to help with all aspects of your cloud operations. Whether you need cost analysis, performance insights, security recommendations, or AI-powered optimizations, I've got you covered.\n\nWhat specific challenge are you facing today?",
        "I'm ready to assist you with intelligent cloud management. My capabilities include real-time monitoring, predictive analytics, cost optimization, security scanning, and automated recommendations.\n\nHow can I help optimize your infrastructure today?"
      ]
    };

    // Analyze user message for context
    const lowerMessage = userMessage.toLowerCase();
    let responseCategory = 'general';
    let categoryMatch = '';

    // Find the best matching category
    for (const [category, config] of Object.entries(responses)) {
      if (category === 'general') continue;
      const matches = config.keywords.filter(keyword => lowerMessage.includes(keyword));
      if (matches.length > 0) {
        responseCategory = category;
        categoryMatch = matches[0];
        break;
      }
    }

    // Select response based on category
    let response;
    if (responseCategory === 'general') {
      response = responses.general[Math.floor(Math.random() * responses.general.length)];
    } else {
      const categoryResponses = responses[responseCategory].responses;
      response = categoryResponses[Math.floor(Math.random() * categoryResponses.length)];
    }

    return {
      text: response,
      category: responseCategory,
      matchedKeyword: categoryMatch,
      confidence: responseCategory !== 'general' ? 0.85 + Math.random() * 0.1 : 0.7
    };
  };

  const handleSendMessage = async () => {
    if (!input.trim()) return;

    const userMessage = {
      id: Date.now(),
      text: input,
      isUser: true,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setConversationContext(prev => [...prev, input]);
    setInput('');
    setIsTyping(true);

    try {
      const aiResponse = await generateAIResponse(input, conversationContext);
      
      const botMessage = {
        id: Date.now() + 1,
        text: aiResponse.text,
        isUser: false,
        timestamp: new Date(),
        category: aiResponse.category,
        confidence: aiResponse.confidence
      };

      setMessages(prev => [...prev, botMessage]);
      setConversationContext(prev => [...prev, aiResponse.text]);
    } catch (error) {
      const errorMessage = {
        id: Date.now() + 1,
        text: "I apologize, but I'm experiencing some technical difficulties. Please try again in a moment. In the meantime, you can use the quick action buttons below for common tasks.",
        isUser: false,
        timestamp: new Date(),
        type: 'error'
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleQuickAction = (query) => {
    setInput(query);
    inputRef.current?.focus();
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const clearConversation = () => {
    setMessages([messages[0]]); // Keep welcome message
    setConversationContext([]);
  };

  const copyMessage = (text) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', gap: 3 }}>
      {/* Header */}
      <Fade in timeout={600}>
        <Card>
          <CardContent sx={{ pb: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Avatar sx={{ 
                  background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                  width: 56,
                  height: 56
                }}>
                  <BotIcon />
                </Avatar>
                <Box>
                  <Typography variant="h5" fontWeight="bold">
                    Atharman AI Assistant
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Intelligent Cloud Operations • Always Learning
                  </Typography>
                </Box>
              </Box>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Tooltip title="Clear conversation">
                  <IconButton onClick={clearConversation} color="primary">
                    <ClearIcon />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Refresh AI">
                  <IconButton color="primary">
                    <RefreshIcon />
                  </IconButton>
                </Tooltip>
              </Box>
            </Box>
          </CardContent>
        </Card>
      </Fade>

      {/* Quick Actions */}
      <Fade in timeout={800}>
        <Card>
          <CardContent sx={{ pb: 2 }}>
            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
              Quick Actions
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              {quickActions.map((action, index) => (
                <QuickActionChip
                  key={index}
                  icon={action.icon}
                  label={action.label}
                  onClick={() => handleQuickAction(action.query)}
                  variant="outlined"
                />
              ))}
            </Box>
          </CardContent>
        </Card>
      </Fade>

      {/* Chat Container */}
      <Fade in timeout={1000}>
        <ChatContainer>
          {/* Messages */}
          <Box sx={{ flex: 1, overflow: 'auto', p: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
            {messages.map((message) => (
              <Box key={message.id} sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
                {!message.isUser && (
                  <Avatar sx={{ 
                    width: 32, 
                    height: 32,
                    background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`
                  }}>
                    <BotIcon sx={{ fontSize: 16 }} />
                  </Avatar>
                )}
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, flex: 1 }}>
                  <MessageBubble isuser={message.isUser ? 1 : 0}>
                    <Typography 
                      variant="body1" 
                      sx={{ 
                        whiteSpace: 'pre-wrap',
                        lineHeight: 1.5
                      }}
                    >
                      {message.text}
                    </Typography>
                    {message.category && (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1 }}>
                        <Chip 
                          size="small" 
                          label={`${message.category} • ${Math.round(message.confidence * 100)}% confidence`}
                          sx={{ fontSize: '0.7rem', height: 20 }}
                        />
                      </Box>
                    )}
                  </MessageBubble>
                  {!message.isUser && (
                    <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', ml: 1 }}>
                      <IconButton size="small" onClick={() => copyMessage(message.text)}>
                        <CopyIcon sx={{ fontSize: 14 }} />
                      </IconButton>
                      <IconButton size="small">
                        <ThumbUpIcon sx={{ fontSize: 14 }} />
                      </IconButton>
                      <IconButton size="small">
                        <ThumbDownIcon sx={{ fontSize: 14 }} />
                      </IconButton>
                      <Typography variant="caption" color="text.secondary">
                        {message.timestamp.toLocaleTimeString()}
                      </Typography>
                    </Box>
                  )}
                </Box>
                {message.isUser && (
                  <Avatar sx={{ width: 32, height: 32, bgcolor: 'primary.main' }}>
                    <PersonIcon sx={{ fontSize: 16 }} />
                  </Avatar>
                )}
              </Box>
            ))}
            
            {isTyping && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Avatar sx={{ 
                  width: 32, 
                  height: 32,
                  background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`
                }}>
                  <BotIcon sx={{ fontSize: 16 }} />
                </Avatar>
                <TypingIndicator>
                  <div className="dot" />
                  <div className="dot" />
                  <div className="dot" />
                  <Typography variant="body2" sx={{ ml: 1 }} color="text.secondary">
                    Atharman is thinking...
                  </Typography>
                </TypingIndicator>
              </Box>
            )}
            <div ref={messagesEndRef} />
          </Box>

          <Divider />

          {/* Input Area */}
          <Box sx={{ p: 2, display: 'flex', gap: 1, alignItems: 'flex-end' }}>
            <TextField
              ref={inputRef}
              fullWidth
              multiline
              maxRows={3}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ask me anything about your cloud infrastructure..."
              variant="outlined"
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 3,
                  backgroundColor: alpha(theme.palette.background.paper, 0.5)
                }
              }}
            />
            <IconButton
              onClick={handleSendMessage}
              disabled={!input.trim() || isTyping}
              sx={{
                background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                color: 'white',
                '&:hover': {
                  background: `linear-gradient(135deg, ${theme.palette.primary.dark}, ${theme.palette.secondary.dark})`,
                  transform: 'scale(1.05)'
                },
                '&:disabled': {
                  background: theme.palette.action.disabledBackground
                }
              }}
            >
              {isTyping ? <CircularProgress size={20} color="inherit" /> : <SendIcon />}
            </IconButton>
          </Box>
        </ChatContainer>
      </Fade>
    </Box>
  );
}

export default AdvancedAIChatbot;