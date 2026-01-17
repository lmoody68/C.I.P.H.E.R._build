"""
Site Learner - Auto-discovery and learning system

Learns which scraping methods work best for each site and saves profiles.
Improves over time as it learns site structures.
"""

import json
import os
from pathlib import Path
from typing import Dict, List, Any, Optional
from datetime import datetime
import logging

logger = logging.getLogger(__name__)


class SiteLearner:
    """Auto-discover and learn about job board structures."""
    
    def __init__(self, profiles_dir: str = 'data/jobs/profiles'):
        """
        Initialize the site learner.
        
        Args:
            profiles_dir: Directory to store learned site profiles
        """
        self.profiles_dir = Path(profiles_dir)
        self.profiles_dir.mkdir(parents=True, exist_ok=True)
        self.profiles = {}
        self._load_profiles()
    
    def _load_profiles(self):
        """Load saved site profiles from disk."""
        for profile_file in self.profiles_dir.glob('*.json'):
            try:
                with open(profile_file, 'r') as f:
                    self.profiles[profile_file.stem] = json.load(f)
            except Exception as e:
                logger.warning(f"Error loading profile {profile_file}: {e}")
    
    def record_scrape(self, site: str, method: str, results_count: int, success: bool):
        """
        Record a scraping attempt to learn what works.
        
        Args:
            site: Website domain (e.g., 'indeed.com')
            method: Scraping method used ('static', 'selenium', 'mcp')
            results_count: Number of jobs found
            success: Whether the scrape succeeded
        """
        site_key = site.replace('.', '_').replace('/', '_')
        
        if site_key not in self.profiles:
            self.profiles[site_key] = {
                'site': site,
                'discovered': datetime.now().isoformat(),
                'methods': {},
                'total_scrapes': 0,
            }
        
        profile = self.profiles[site_key]
        profile['total_scrapes'] += 1
        
        if method not in profile['methods']:
            profile['methods'][method] = {
                'success_count': 0,
                'fail_count': 0,
                'success_rate': 0.0,
                'avg_results': 0.0,
            }
        
        method_stats = profile['methods'][method]
        
        if success:
            method_stats['success_count'] += 1
            # Update average results
            total_results = (method_stats['avg_results'] * 
                           (method_stats['success_count'] - 1) + results_count)
            method_stats['avg_results'] = total_results / method_stats['success_count']
        else:
            method_stats['fail_count'] += 1
        
        # Calculate success rate
        total_attempts = method_stats['success_count'] + method_stats['fail_count']
        method_stats['success_rate'] = method_stats['success_count'] / total_attempts
        
        # Save updated profile
        self._save_profile(site_key, profile)
    
    def get_best_method(self, site: str) -> Optional[str]:
        """
        Get the best scraping method for a site based on learning history.
        
        Returns method name or None if no history.
        """
        site_key = site.replace('.', '_').replace('/', '_')
        
        if site_key not in self.profiles:
            return None
        
        profile = self.profiles[site_key]
        methods = profile.get('methods', {})
        
        if not methods:
            return None
        
        # Sort by success rate, then by average results
        sorted_methods = sorted(
            methods.items(),
            key=lambda x: (x[1]['success_rate'], x[1]['avg_results']),
            reverse=True
        )
        
        return sorted_methods[0][0] if sorted_methods else None
    
    def get_profile(self, site: str) -> Optional[Dict[str, Any]]:
        """Get the learned profile for a site."""
        site_key = site.replace('.', '_').replace('/', '_')
        return self.profiles.get(site_key)
    
    def list_learned_sites(self) -> List[str]:
        """List all sites we've learned about."""
        return [p['site'] for p in self.profiles.values()]
    
    def get_statistics(self) -> Dict[str, Any]:
        """Get learning statistics."""
        total_scrapes = sum(p['total_scrapes'] for p in self.profiles.values())
        total_sites = len(self.profiles)
        
        # Calculate overall success rate
        total_success = 0
        total_attempts = 0
        for profile in self.profiles.values():
            for method in profile['methods'].values():
                total_success += method['success_count']
                total_attempts += method['success_count'] + method['fail_count']
        
        overall_success_rate = total_success / total_attempts if total_attempts > 0 else 0
        
        return {
            'total_sites_learned': total_sites,
            'total_scrapes': total_scrapes,
            'total_success': total_success,
            'total_attempts': total_attempts,
            'overall_success_rate': overall_success_rate,
        }
    
    def _save_profile(self, site_key: str, profile: Dict[str, Any]):
        """Save a site profile to disk."""
        profile_path = self.profiles_dir / f"{site_key}.json"
        try:
            with open(profile_path, 'w') as f:
                json.dump(profile, f, indent=2)
        except Exception as e:
            logger.error(f"Error saving profile {profile_path}: {e}")
    
    def export_profiles(self) -> Dict[str, Dict[str, Any]]:
        """Export all learned profiles."""
        return {
            site_key: {
                **profile,
                'best_method': self.get_best_method(profile['site'])
            }
            for site_key, profile in self.profiles.items()
        }
    
    def import_profiles(self, profiles_data: Dict[str, Dict[str, Any]]):
        """Import profiles from external source."""
        for site_key, profile in profiles_data.items():
            self.profiles[site_key] = profile
            self._save_profile(site_key, profile)
