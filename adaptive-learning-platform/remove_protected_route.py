#!/usr/bin/env python3
import os
import re
from pathlib import Path

app_dir = Path("./app")

for file_path in app_dir.rglob("*.tsx"):
    with open(file_path, 'r') as f:
        content = f.read()
    
    original_content = content
    
    # Remove <ProtectedRoute> opening tags (with children prop or self-closing)
    content = re.sub(r'<ProtectedRoute[^>]*>', '', content)
    
    # Remove </ProtectedRoute> closing tags
    content = re.sub(r'</ProtectedRoute>', '', content)
    
    if content != original_content:
        with open(file_path, 'w') as f:
            f.write(content)
        print(f"Removed ProtectedRoute from {file_path}")

print("Done!")
