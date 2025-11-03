"""
Convert SVG Mermaid diagrams to PNG for LaTeX inclusion
"""
import subprocess
import os
from pathlib import Path

# Get the current directory
current_dir = Path(__file__).parent

# List of important diagrams to convert
important_diagrams = [
    'diagram_01_data_pipeline.svg',      # Essential for understanding data flow
    'diagram_02_ml_forecasting.svg',     # Critical for ML explanation
    'diagram_03_anomaly_detection.svg',  # Key for anomaly detection
    'diagram_06_system_architecture.svg' # Essential system overview
]

print("Converting SVG diagrams to PNG...")
print("=" * 60)

for svg_file in important_diagrams:
    svg_path = current_dir / svg_file
    png_file = svg_file.replace('.svg', '.png')
    png_path = current_dir / png_file
    
    if not svg_path.exists():
        print(f"⚠️  {svg_file} not found, skipping...")
        continue
    
    print(f"\n📄 Converting: {svg_file}")
    
    try:
        # Try using Inkscape (if installed)
        result = subprocess.run(
            ['inkscape', str(svg_path), '--export-filename', str(png_path), 
             '--export-width=1920', '--export-background=white'],
            capture_output=True,
            text=True,
            timeout=30
        )
        
        if result.returncode == 0 and png_path.exists():
            print(f"✅ Created: {png_file}")
        else:
            print(f"❌ Inkscape conversion failed")
            print(f"   Error: {result.stderr[:200]}")
    
    except FileNotFoundError:
        print(f"❌ Inkscape not found. Trying cairosvg...")
        
        try:
            import cairosvg
            cairosvg.svg2png(
                url=str(svg_path),
                write_to=str(png_path),
                output_width=1920,
                background_color='white'
            )
            print(f"✅ Created: {png_file} (using cairosvg)")
        
        except ImportError:
            print(f"❌ cairosvg not installed")
            print(f"   Install with: pip install cairosvg")
        except Exception as e:
            print(f"❌ Conversion failed: {e}")
    
    except Exception as e:
        print(f"❌ Conversion failed: {e}")

print("\n" + "=" * 60)
print("Conversion complete!")
print("\nTo install conversion tools:")
print("  Option 1 (Inkscape): Download from https://inkscape.org/")
print("  Option 2 (cairosvg): pip install cairosvg")
