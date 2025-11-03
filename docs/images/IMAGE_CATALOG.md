# FISO Image Catalog

Visual reference guide for all documentation images.

---

## 1. Data Pipeline Architecture

### Real-Time Data Pipeline (Mermaid)

![Data Pipeline](diagram_01_data_pipeline.svg)
**File:** `diagram_01_data_pipeline.svg`  
**Description:** Shows the complete data flow from AWS/Azure/GCP through ingestion, transformation, and storage layers.

### Pipeline Flow (PNG)

![Pipeline](pipeline.png)
**File:** `pipeline.png`  
**Description:** High-level pipeline visualization showing data flow stages.

### Real-Time Pipeline (PNG)

![Real-time Pipeline](realtime_pipeline.png)
**File:** `realtime_pipeline.png`  
**Description:** Detailed real-time data processing pipeline with timing metrics.

---

## 2. Machine Learning Architecture

### ML Forecasting Architecture (Mermaid)

![ML Forecasting](diagram_02_ml_forecasting.svg)
**File:** `diagram_02_ml_forecasting.svg`  
**Description:** Prophet-based forecasting architecture with feature engineering and validation.

### Model Workflow (PNG)

![Model Workflow](model_workflow.png)
**File:** `model_workflow.png`  
**Description:** Complete ML model training, validation, and deployment workflow.

---

## 3. Anomaly Detection

### Anomaly Detection Pipeline (Mermaid)

![Anomaly Detection](diagram_03_anomaly_detection.svg)
**File:** `diagram_03_anomaly_detection.svg`  
**Description:** Isolation Forest-based anomaly detection with severity classification.

---

## 4. NLP Query Processing

### NLP Processing Pipeline (Mermaid)

![NLP Processing](diagram_04_nlp_processing.svg)
**File:** `diagram_04_nlp_processing.svg`  
**Description:** Natural language query processing with intent recognition (7 stages, 80-85% accuracy).

---

## 5. System Architecture

### Complete System Architecture (Mermaid)

![System Architecture](diagram_06_system_architecture.svg)
**File:** `diagram_06_system_architecture.svg`  
**Description:** Full 5-tier architecture: UI Layer, API Gateway, Business Logic, Data Layer, Infrastructure.

### Architecture Overview (PNG)

![Architecture](architecture.png)
**File:** `architecture.png`  
**Description:** High-level system architecture diagram showing all major components.

### System Architecture (PNG)

![System Architecture Detailed](system_architecture.png)
**File:** `system_architecture.png`  
**Description:** Detailed system architecture with component interactions.

### Block Diagram (PNG)

![Block Diagram](block_diagram.png)
**File:** `block_diagram.png`  
**Description:** Simplified block-level view of system components.

---

## 6. Scalability & Performance

### Scalability Visualization (Mermaid)

![Scalability](diagram_05_scalability.svg)
**File:** `diagram_05_scalability.svg`  
**Description:** Scalability metrics showing response time, memory, throughput, and CPU usage under load.

### System Performance Metrics (PNG)

![Performance Metrics](system_performance_metrics.png)
**File:** `system_performance_metrics.png`  
**Description:** System-wide performance metrics with graphs and charts.

### AI Performance Analysis (PNG)

![AI Performance](ai_performance_analysis.png)
**File:** `ai_performance_analysis.png`  
**Description:** AI model performance analysis including accuracy, precision, recall metrics.

---

## 7. Communication & API

### WebSocket Communication (Mermaid Sequence)

![WebSocket](diagram_07_websocket_comm.svg)
**File:** `diagram_07_websocket_comm.svg`  
**Description:** Real-time WebSocket communication sequence between client and server.

### API Request Flow (Mermaid Sequence)

![API Flow](diagram_08_api_flow.svg)
**File:** `diagram_08_api_flow.svg`  
**Description:** API request/response flow with Redis caching logic.

---

## 8. Data Quality & Deployment

### Data Quality Scoring (Mermaid)

![Data Quality](diagram_09_data_quality.svg)
**File:** `diagram_09_data_quality.svg`  
**Description:** Data quality scoring process with weighted validation metrics (96.8% average quality).

### Deployment Architecture (Mermaid)

![Deployment](diagram_10_deployment.svg)
**File:** `diagram_10_deployment.svg`  
**Description:** Kubernetes deployment architecture with pods, services, and ingress.

---

## 9. Branding Assets

### FISO/Atharman Logo

![Logo](atharman_logo.svg)
**File:** `atharman_logo.svg`  
**Description:** Official project logo (vector format).

### Favicon

![Favicon](atharman_favicon.svg)
**File:** `atharman_favicon.svg`  
**Description:** Favicon for web applications (16x16, 32x32 scalable).

---

## Quick Reference Table

| Category          | Files                                                                                            | Format   | Best Use                            |
| ----------------- | ------------------------------------------------------------------------------------------------ | -------- | ----------------------------------- |
| **Architecture**  | architecture.png, system_architecture.png, block_diagram.png, diagram_06_system_architecture.svg | PNG, SVG | Documentation, presentations        |
| **Data Pipeline** | pipeline.png, realtime_pipeline.png, diagram_01_data_pipeline.svg                                | PNG, SVG | Technical docs, reports             |
| **ML/AI**         | model_workflow.png, diagram_02_ml_forecasting.svg, diagram_03_anomaly_detection.svg              | PNG, SVG | ML documentation, papers            |
| **Performance**   | system_performance_metrics.png, ai_performance_analysis.png, diagram_05_scalability.svg          | PNG, SVG | Performance reports, analysis       |
| **Communication** | diagram_07_websocket_comm.svg, diagram_08_api_flow.svg                                           | SVG      | API documentation, developer guides |
| **Process Flows** | diagram_04_nlp_processing.svg, diagram_09_data_quality.svg                                       | SVG      | Process documentation               |
| **Deployment**    | diagram_10_deployment.svg                                                                        | SVG      | DevOps docs, deployment guides      |
| **Branding**      | atharman_logo.svg, atharman_favicon.svg                                                          | SVG      | Web, presentations, branding        |

---

## Image Dimensions & Specifications

### PNG Files (Raster)

- **Resolution:** 1920x1080 or higher
- **DPI:** 300 (print quality)
- **Color Space:** RGB
- **Compression:** PNG-8 or PNG-24

### SVG Files (Vector)

- **Format:** SVG 1.1
- **Scalability:** Infinite (vector)
- **Best for:** Print, PDF, high-resolution displays
- **Compatibility:** All modern browsers, LaTeX (with proper packages)

---

## Usage Examples

### In LaTeX Documents

```latex
% PNG images
\includegraphics[width=0.8\textwidth]{images/architecture.png}

% For SVG (requires \usepackage{svg})
\includesvg[width=0.8\textwidth]{images/diagram_06_system_architecture}
```

### In Markdown (GitHub, GitLab)

```markdown
![Architecture](images/architecture.png)
![Data Pipeline](images/diagram_01_data_pipeline.svg)
```

### In HTML

```html
<img src="images/architecture.png" alt="FISO Architecture" width="800" />
<object
  data="images/diagram_06_system_architecture.svg"
  type="image/svg+xml"
></object>
```

---

**Last Updated:** November 3, 2025  
**Total Images:** 26 files (16 SVG, 6 PNG, 4 utility files)
