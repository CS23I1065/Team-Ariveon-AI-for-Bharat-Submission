#!/usr/bin/env python3
import os
import re
from pathlib import Path

routes_dir = Path("./routes")

for file_path in routes_dir.glob("*.routes.ts"):
    with open(file_path, 'r') as f:
        content = f.read()
    
    # Replace User not authenticated with User ID required
    content = content.replace(
        "throw new AppError('User not authenticated', 401);",
        "throw new AppError('User ID is required', 400);"
    )
    
    # Fix if statements that check userId but still have the wrong error
    pattern = r'if \(!userId\) \{\s*throw new AppError\(\'User not authenticated\', 401\);'
    replacement = 'if (!userId) {\n      throw new AppError(\'User ID is required\', 400);'
    content = re.sub(pattern, replacement, content)
    
    with open(file_path, 'w') as f:
        f.write(content)
    
    print(f"Fixed {file_path}")

print("Done!")
