#!/usr/bin/env python3
"""
FISO Production Deployment Script
Comprehensive production deployment with health checks and monitoring
"""

import os
import sys
import subprocess
import time
import requests
import json
import logging
from datetime import datetime
from pathlib import Path
import signal

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler('logs/deployment.log'),
        logging.StreamHandler()
    ]
)
logger = logging.getLogger(__name__)

class FISODeployment:
    """FISO Production Deployment Manager"""
    
    def __init__(self):
        self.project_root = Path(__file__).parent
        self.backend_port = 8000
        self.frontend_port = 3000
        self.processes = {}
        
    def check_prerequisites(self):
        """Check all prerequisites for deployment"""
        logger.info("🔍 Checking prerequisites...")
        
        # Check Python version
        python_version = sys.version_info
        if python_version < (3, 8):
            raise Exception(f"Python 3.8+ required, found {python_version}")
        logger.info(f"✅ Python {python_version.major}.{python_version.minor} OK")
        
        # Check Node.js
        try:
            result = subprocess.run(['node', '--version'], capture_output=True, text=True)
            if result.returncode != 0:
                raise Exception("Node.js not found")
            node_version = result.stdout.strip()
            logger.info(f"✅ Node.js {node_version} OK")
        except FileNotFoundError:
            raise Exception("Node.js not installed")
        
        # Check required files
        required_files = [
            'production_api_server.py',
            'frontend/package.json',
            'requirements-production.txt'
        ]
        
        for file_path in required_files:
            if not (self.project_root / file_path).exists():
                raise Exception(f"Required file not found: {file_path}")
        
        logger.info("✅ All prerequisites satisfied")
    
    def setup_environment(self):
        """Setup production environment"""
        logger.info("🔧 Setting up production environment...")
        
        # Create logs directory
        logs_dir = self.project_root / 'logs'
        logs_dir.mkdir(exist_ok=True)
        
        # Check environment file
        env_file = self.project_root / '.env'
        if not env_file.exists():
            logger.warning("⚠️  .env file not found, creating from template...")
            template_file = self.project_root / '.env.production.template'
            if template_file.exists():
                # Copy template and prompt for configuration
                with open(template_file, 'r') as f:
                    template_content = f.read()
                
                with open(env_file, 'w') as f:
                    f.write(template_content)
                
                logger.warning("📝 Please configure .env file with your actual values before proceeding")
                return False
        
        logger.info("✅ Environment setup complete")
        return True
    
    def install_dependencies(self):
        """Install all required dependencies"""
        logger.info("📦 Installing dependencies...")
        
        # Install Python dependencies
        logger.info("Installing Python packages...")
        try:
            subprocess.run([
                sys.executable, '-m', 'pip', 'install', '-r', 'requirements-production.txt'
            ], check=True, cwd=self.project_root)
            logger.info("✅ Python dependencies installed")
        except subprocess.CalledProcessError as e:
            raise Exception(f"Failed to install Python dependencies: {e}")
        
        # Install Node.js dependencies
        logger.info("Installing Node.js packages...")
        frontend_dir = self.project_root / 'frontend'
        try:
            subprocess.run(['npm', 'install'], check=True, cwd=frontend_dir)
            logger.info("✅ Node.js dependencies installed")
        except subprocess.CalledProcessError as e:
            raise Exception(f"Failed to install Node.js dependencies: {e}")
    
    def setup_database(self):
        """Setup production database"""
        logger.info("🗄️  Setting up database...")
        
        try:
            # Run database initialization
            from database.models import create_tables, init_sample_data
            create_tables()
            init_sample_data()
            logger.info("✅ Database setup complete")
        except Exception as e:
            logger.error(f"Database setup failed: {e}")
            raise
    
    def build_frontend(self):
        """Build frontend for production"""
        logger.info("🏗️  Building frontend...")
        
        frontend_dir = self.project_root / 'frontend'
        try:
            subprocess.run(['npm', 'run', 'build'], check=True, cwd=frontend_dir)
            logger.info("✅ Frontend build complete")
        except subprocess.CalledProcessError as e:
            raise Exception(f"Frontend build failed: {e}")
    
    def start_backend(self):
        """Start backend server"""
        logger.info("🚀 Starting backend server...")
        
        try:
            # Start backend process
            backend_process = subprocess.Popen([
                sys.executable, 'production_api_server.py'
            ], cwd=self.project_root)
            
            self.processes['backend'] = backend_process
            
            # Wait for backend to start
            self.wait_for_service('backend', f'http://localhost:{self.backend_port}/health', 30)
            logger.info("✅ Backend server started")
            
        except Exception as e:
            raise Exception(f"Failed to start backend: {e}")
    
    def start_frontend(self):
        """Start frontend server"""
        logger.info("🌐 Starting frontend server...")
        
        frontend_dir = self.project_root / 'frontend'
        try:
            # Start frontend process
            env = os.environ.copy()
            env['BROWSER'] = 'none'  # Don't auto-open browser
            
            frontend_process = subprocess.Popen([
                'npm', 'start'
            ], cwd=frontend_dir, env=env)
            
            self.processes['frontend'] = frontend_process
            
            # Wait for frontend to start
            self.wait_for_service('frontend', f'http://localhost:{self.frontend_port}', 60)
            logger.info("✅ Frontend server started")
            
        except Exception as e:
            raise Exception(f"Failed to start frontend: {e}")
    
    def wait_for_service(self, service_name, url, timeout=30):
        """Wait for a service to become available"""
        logger.info(f"⏳ Waiting for {service_name} to become available...")
        
        start_time = time.time()
        while time.time() - start_time < timeout:
            try:
                response = requests.get(url, timeout=5)
                if response.status_code == 200:
                    return True
            except requests.RequestException:
                pass
            
            time.sleep(2)
        
        raise Exception(f"{service_name} did not become available within {timeout} seconds")
    
    def run_health_checks(self):
        """Run comprehensive health checks"""
        logger.info("🏥 Running health checks...")
        
        checks = [
            ('Backend Health', f'http://localhost:{self.backend_port}/health'),
            ('Frontend', f'http://localhost:{self.frontend_port}'),
            ('API Endpoints', f'http://localhost:{self.backend_port}/cost/summary'),
            ('Operations Endpoint', f'http://localhost:{self.backend_port}/api/operations/recommend')
        ]
        
        all_healthy = True
        
        for check_name, url in checks:
            try:
                if 'operations/recommend' in url:
                    # POST request for operations endpoint
                    response = requests.post(url, json={
                        "expectedTraffic": {"daily": 1000, "peak": 5000, "regions": ["us-east-1"], "growth": 10},
                        "budget": {"monthly": 500, "priority": "balanced", "currency": "USD"},
                        "systemSpecs": {"cpu": 2, "memory": 8, "storage": 50, "storageType": "ssd", "bandwidth": 100},
                        "notifications": {"budgetAlerts": True, "performanceAlerts": True, "securityAlerts": True, "emailFrequency": "daily", "thresholds": {"cost": 80, "performance": 95, "uptime": 99.9}}
                    }, timeout=10)
                else:
                    response = requests.get(url, timeout=10)
                
                if response.status_code == 200:
                    logger.info(f"✅ {check_name}: OK")
                else:
                    logger.error(f"❌ {check_name}: HTTP {response.status_code}")
                    all_healthy = False
                    
            except requests.RequestException as e:
                logger.error(f"❌ {check_name}: {e}")
                all_healthy = False
        
        if all_healthy:
            logger.info("✅ All health checks passed")
        else:
            logger.error("❌ Some health checks failed")
            
        return all_healthy
    
    def run_performance_tests(self):
        """Run basic performance tests"""
        logger.info("⚡ Running performance tests...")
        
        test_urls = [
            f'http://localhost:{self.backend_port}/health',
            f'http://localhost:{self.backend_port}/cost/summary',
            f'http://localhost:{self.backend_port}/providers/comparison'
        ]
        
        for url in test_urls:
            start_time = time.time()
            try:
                response = requests.get(url, timeout=10)
                end_time = time.time()
                
                response_time = (end_time - start_time) * 1000
                
                if response.status_code == 200:
                    if response_time < 1000:  # Under 1 second
                        logger.info(f"✅ {url}: {response_time:.0f}ms")
                    else:
                        logger.warning(f"⚠️  {url}: {response_time:.0f}ms (slow)")
                else:
                    logger.error(f"❌ {url}: HTTP {response.status_code}")
                    
            except requests.RequestException as e:
                logger.error(f"❌ {url}: {e}")
    
    def show_deployment_info(self):
        """Show deployment information"""
        logger.info("🎉 FISO Production Deployment Complete!")
        print("\n" + "="*60)
        print("🚀 FISO ENTERPRISE AI CLOUD INTELLIGENCE PLATFORM")
        print("="*60)
        print(f"🌐 Frontend Dashboard: http://localhost:{self.frontend_port}")
        print(f"🔧 Backend API: http://localhost:{self.backend_port}")
        print(f"📚 API Documentation: http://localhost:{self.backend_port}/docs")
        print("="*60)
        print("\n📋 Available Features:")
        print("  ✅ Real-time Cloud Cost Analytics")
        print("  ✅ AI-Powered Provider Recommendations")
        print("  ✅ Operations Requirements Analysis")
        print("  ✅ Multi-Cloud Cost Optimization")
        print("  ✅ Predictive Cost Modeling")
        print("  ✅ Anomaly Detection")
        print("  ✅ Performance Monitoring")
        print("\n🎯 Operations Tab Features:")
        print("  ✅ Traffic Requirements Configuration")
        print("  ✅ Budget and Priority Settings")
        print("  ✅ System Specifications Input")
        print("  ✅ Notification Preferences")
        print("  ✅ AI-Powered Provider Recommendations")
        print("  ✅ Cost Optimization Suggestions")
        print("\n⚠️  Production Notes:")
        print("  • Configure .env file with real cloud credentials")
        print("  • Set up proper SSL certificates for HTTPS")
        print("  • Configure production database (PostgreSQL)")
        print("  • Set up monitoring and alerting")
        print("  • Configure backup and disaster recovery")
        print("\n🔧 Management Commands:")
        print("  • View logs: tail -f logs/fiso_production.log")
        print("  • Stop services: Ctrl+C")
        print("  • Health check: curl http://localhost:8000/health")
        print("="*60 + "\n")
    
    def cleanup(self):
        """Clean up processes on exit"""
        logger.info("🧹 Cleaning up processes...")
        
        for name, process in self.processes.items():
            if process.poll() is None:  # Process is still running
                logger.info(f"Stopping {name}...")
                process.terminate()
                try:
                    process.wait(timeout=10)
                except subprocess.TimeoutExpired:
                    logger.warning(f"Force killing {name}...")
                    process.kill()
    
    def deploy(self):
        """Run complete deployment process"""
        try:
            self.check_prerequisites()
            
            if not self.setup_environment():
                return False
            
            self.install_dependencies()
            self.setup_database()
            # self.build_frontend()  # Skip build for development
            
            self.start_backend()
            time.sleep(3)  # Give backend time to fully start
            
            self.start_frontend()
            time.sleep(5)  # Give frontend time to fully start
            
            if self.run_health_checks():
                self.run_performance_tests()
                self.show_deployment_info()
                
                # Keep running until interrupted
                try:
                    while True:
                        time.sleep(10)
                        # Periodic health check
                        if not self.run_health_checks():
                            logger.error("Health check failed, stopping deployment")
                            break
                except KeyboardInterrupt:
                    logger.info("Deployment stopped by user")
                
                return True
            else:
                logger.error("Health checks failed, stopping deployment")
                return False
                
        except Exception as e:
            logger.error(f"Deployment failed: {e}")
            return False
        finally:
            self.cleanup()

def signal_handler(signum, frame):
    """Handle shutdown signals"""
    logger.info("Received shutdown signal")
    sys.exit(0)

if __name__ == "__main__":
    # Register signal handlers
    signal.signal(signal.SIGINT, signal_handler)
    signal.signal(signal.SIGTERM, signal_handler)
    
    # Create logs directory
    os.makedirs('logs', exist_ok=True)
    
    # Run deployment
    deployment = FISODeployment()
    success = deployment.deploy()
    
    sys.exit(0 if success else 1)