import json
import sys
import os

# Add current directory to path so we can import server modules
sys.path.append(os.path.join(os.getcwd(), "server"))

try:
    import schemas
    print("Successfully imported schemas")
except ImportError as e:
    print(f"Error importing schemas: {e}")
    sys.exit(1)

def validate_example():
    example_path = "docs/RailTwin Junction JSON Example.json"
    with open(example_path, "r") as f:
        data = json.load(f)
    
    try:
        junction = schemas.JunctionCreate(**data)
        print("Successfully validated example JSON with JunctionCreate schema")
        
        # Verify specific fields
        print(f"Junction ID: {junction.junction_id}")
        print(f"Nodes count: {len(junction.nodes)}")
        print(f"Edges count: {len(junction.edges)}")
        
        # Test model_dump
        dumped = junction.model_dump()
        print("Successfully dumped junction to dict")
        
    except Exception as e:
        print(f"Validation failed: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)

if __name__ == "__main__":
    validate_example()
