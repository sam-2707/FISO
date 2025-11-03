# FISO Documentation Images

This directory contains all visual assets used in FISO documentation, reports, and presentations.

## Architecture Diagrams

### Core System Diagrams (PNG)

- **architecture.png** - Complete FISO system architecture overview
- **system_architecture.png** - Detailed system architecture with all components
- **block_diagram.png** - High-level block diagram of FISO components
- **pipeline.png** - Data processing pipeline flow
- **realtime_pipeline.png** - Real-time data pipeline architecture
- **model_workflow.png** - Machine learning model workflow

### Mermaid Diagrams (SVG - Vector Graphics)

Generated from `FISO_Diagrams.md` for high-quality documentation:

1. **diagram_01_data_pipeline.svg** - Real-time data ingestion and processing pipeline
2. **diagram_02_ml_forecasting.svg** - Prophet ML forecasting architecture
3. **diagram_03_anomaly_detection.svg** - Isolation Forest anomaly detection pipeline
4. **diagram_04_nlp_processing.svg** - Natural language query processing flow
5. **diagram_05_scalability.svg** - System scalability visualization with metrics
6. **diagram_06_system_architecture.svg** - Complete system architecture (5-tier)
7. **diagram_07_websocket_comm.svg** - WebSocket communication sequence diagram
8. **diagram_08_api_flow.svg** - API request flow with caching logic
9. **diagram_09_data_quality.svg** - Data quality scoring process
10. **diagram_10_deployment.svg** - Kubernetes deployment architecture

## Performance & Analysis

- **ai_performance_analysis.png** - AI model performance analysis charts
- **system_performance_metrics.png** - System-wide performance metrics visualization

## Branding Assets

- **atharman_logo.svg** - FISO/Atharman project logo (vector)
- **atharman_favicon.svg** - Favicon for web applications (vector)

## Generation Scripts

PlantUML and Python scripts for regenerating diagrams:

- **generate_architecture.py** - Generates system architecture diagrams
- **generate_pipeline.py** - Generates pipeline flow diagrams
- **generate_performance_charts.py** - Generates performance metric charts
- **generate_ai_analysis.py** - Generates AI performance analysis visualizations
- **architecture.puml** - PlantUML source for architecture diagrams
- **model_workflow.puml** - PlantUML source for ML workflow
- **pipeline.puml** - PlantUML source for pipeline diagrams

## Usage in Documentation

### LaTeX Documents

Reference images in LaTeX using relative paths:

```latex
\includegraphics[width=0.8\textwidth]{images/architecture.png}
```

### Markdown Files

Reference images in Markdown:

```markdown
![System Architecture](images/architecture.png)
```

### Mermaid Diagrams

For live rendering in GitHub/GitLab, use the source `FISO_Diagrams.md` file.
For static documentation, use the pre-rendered SVG files.

## Image Formats

- **PNG** - Raster graphics for screenshots and generated charts (good for displays)
- **SVG** - Vector graphics for diagrams (scalable, perfect for print/PDF)
- **PlantUML (.puml)** - Source files for regenerating architecture diagrams

## Regenerating Images

To regenerate PNG diagrams:

```bash
python generate_architecture.py
python generate_pipeline.py
python generate_performance_charts.py
```

To regenerate SVG from Mermaid:

```bash
# Install mermaid-cli if needed
npm install -g @mermaid-js/mermaid-cli

# Generate SVGs from FISO_Diagrams.md
mmdc -i ../FISO_Diagrams.md -o .
```

## Notes

- All diagrams maintain consistent styling and color schemes
- SVG files are preferred for documentation that will be printed or converted to PDF
- PNG files are optimized for web display and presentations
- Keep original source files (.puml, .py scripts) for future modifications
