#!/usr/bin/env python3
"""
Script to create default forum data
"""
import sys
import os

# Add the app directory to the Python path
sys.path.insert(0, os.path.dirname(__file__))

# Import all models to ensure they are registered
from app.database import get_db, engine
from app.models import user, forum, file  # Import all models
from app.models.forum import Category
from sqlalchemy.orm import Session

def create_default_categories():
    """Create default forum categories"""
    print("Creating default categories...")
    
    # Get database session
    db = next(get_db())
    
    try:
        # Check if categories already exist
        existing_count = db.query(Category).count()
        if existing_count > 0:
            print(f"Categories already exist ({existing_count} found). Skipping...")
            return
        
        # Create default categories
        categories = [
            Category(
                name="General Discussion",
                description="General topics and discussions",
                slug="general",
                position=1,
                is_active=True
            ),
            Category(
                name="Technology",
                description="Technology news and discussions", 
                slug="technology",
                position=2,
                is_active=True
            ),
            Category(
                name="Privacy & Security",
                description="Privacy tools and security discussions",
                slug="privacy-security", 
                position=3,
                is_active=True
            ),
            Category(
                name="Off Topic",
                description="Off-topic discussions",
                slug="off-topic",
                position=4,
                is_active=True
            )
        ]
        
        # Add categories to database
        for category in categories:
            db.add(category)
            
        db.commit()
        print(f"✅ Successfully created {len(categories)} categories")
        
        # Display created categories
        for cat in categories:
            print(f"   - {cat.name} ({cat.slug})")
            
    except Exception as e:
        print(f"❌ Error creating categories: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    print("🚀 XSIS Forum - Default Data Creator")
    print("=" * 40)
    create_default_categories()
    print("=" * 40)
    print("✨ Done!")
