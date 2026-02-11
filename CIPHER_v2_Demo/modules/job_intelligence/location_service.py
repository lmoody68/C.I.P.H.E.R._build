"""
Location Service - Geolocation and radius-based job filtering

Handles:
- City/State → Coordinates conversion (geopy)
- Zipcode → Coordinates conversion
- Haversine distance calculations
- Job filtering by distance radius
"""

import logging
from typing import Dict, List, Tuple, Optional, Any
from math import radians, sin, cos, sqrt, atan2
import zipcodes

try:
    from geopy.geocoders import Nominatim
    HAS_GEOPY = True
except ImportError:
    HAS_GEOPY = False

logger = logging.getLogger(__name__)


class LocationService:
    """Service for location-based job filtering."""
    
    # US major cities with coordinates (fallback data)
    MAJOR_CITIES = {
        'new york, ny': (40.7128, -74.0060),
        'los angeles, ca': (34.0522, -118.2437),
        'chicago, il': (41.8781, -87.6298),
        'san francisco, ca': (37.7749, -122.4194),
        'seattle, wa': (47.6062, -122.3321),
        'boston, ma': (42.3601, -71.0589),
        'denver, co': (39.7392, -104.9903),
        'austin, tx': (30.2672, -97.7431),
        'portland, or': (45.5152, -122.6784),
        'miami, fl': (25.7617, -80.1918),
        'atlanta, ga': (33.7490, -84.3880),
        'phoenix, az': (33.4484, -112.0742),
        'dallas, tx': (32.7767, -96.7970),
        'houston, tx': (29.7604, -95.3698),
        'san diego, ca': (32.7157, -117.1611),
        'st. louis, mo': (38.6270, -90.1994),
        'minneapolis, mn': (44.9537, -93.0900),
        'philadelphia, pa': (39.9526, -75.1652),
        'washington, dc': (38.9072, -77.0369),
        'baltimore, md': (39.2904, -76.6122),
    }
    
    def __init__(self):
        """Initialize location service."""
        self.geocoder = None
        if HAS_GEOPY:
            try:
                self.geocoder = Nominatim(user_agent="cipher_location_service")
                logger.info("Geopy geocoder initialized")
            except Exception as e:
                logger.warning(f"Failed to initialize geopy: {e}. Using fallback data.")
        else:
            logger.warning("geopy not installed. Using fallback location data.")
    
    @staticmethod
    def haversine_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
        """
        Calculate distance between two coordinates using Haversine formula.
        
        Args:
            lat1, lon1: First point coordinates (decimal degrees)
            lat2, lon2: Second point coordinates (decimal degrees)
            
        Returns:
            Distance in miles
        """
        # Earth's radius in miles
        R = 3959
        
        # Convert to radians
        lat1_rad = radians(lat1)
        lon1_rad = radians(lon1)
        lat2_rad = radians(lat2)
        lon2_rad = radians(lon2)
        
        # Haversine formula
        dlat = lat2_rad - lat1_rad
        dlon = lon2_rad - lon1_rad
        
        a = sin(dlat / 2) ** 2 + cos(lat1_rad) * cos(lat2_rad) * sin(dlon / 2) ** 2
        c = 2 * atan2(sqrt(a), sqrt(1 - a))
        distance = R * c
        
        return distance
    
    def parse_location(self, location_str: str) -> Optional[Tuple[float, float]]:
        """
        Parse location string to coordinates.
        
        Supports:
        - City, State (e.g., "San Francisco, CA")
        - City, State ZIP (e.g., "San Francisco, CA 94102")
        - Zipcode only (e.g., "94102")
        - "Remote" → returns None
        
        Args:
            location_str: Location string to parse
            
        Returns:
            (latitude, longitude) tuple or None if Remote/not found
        """
        location_str = location_str.strip().lower()
        
        # Handle Remote
        if location_str == 'remote':
            logger.info("Location: Remote (no geographic constraints)")
            return None
        
        # Try zipcode first
        if location_str.isdigit() and len(location_str) == 5:
            return self._zipcode_to_coords(location_str)
        
        # Try major cities (exact match first)
        if location_str in self.MAJOR_CITIES:
            coords = self.MAJOR_CITIES[location_str]
            logger.info(f"Location: {location_str} → {coords}")
            return coords
        
        # Try geopy if available
        if self.geocoder:
            try:
                result = self.geocoder.geocode(location_str, timeout=5)
                if result:
                    coords = (result.latitude, result.longitude)
                    logger.info(f"Location: {location_str} → {coords} (via geopy)")
                    return coords
            except Exception as e:
                logger.warning(f"Geopy lookup failed for '{location_str}': {e}")
        
        # Try partial match in major cities
        for city_key, coords in self.MAJOR_CITIES.items():
            if location_str in city_key or city_key in location_str:
                logger.info(f"Location: {location_str} → {coords} (partial match)")
                return coords
        
        logger.warning(f"Location not found: {location_str}")
        return None
    
    def _zipcode_to_coords(self, zipcode: str) -> Optional[Tuple[float, float]]:
        """
        Convert zipcode to coordinates.
        
        Args:
            zipcode: 5-digit zipcode string
            
        Returns:
            (latitude, longitude) tuple or None if not found
        """
        try:
            result = zipcodes.matching(zipcode)
            if result:
                zip_data = result[0]
                coords = (zip_data['lat'], zip_data['long'])
                logger.info(f"Zipcode: {zipcode} → {coords}")
                return coords
        except Exception as e:
            logger.warning(f"Zipcode lookup failed for {zipcode}: {e}")
        
        return None
    
    def filter_jobs_by_radius(
        self,
        jobs: List[Dict[str, Any]],
        search_location: str,
        radius_miles: Optional[int] = None
    ) -> List[Dict[str, Any]]:
        """
        Filter jobs by distance from search location.
        
        Args:
            jobs: List of job dictionaries (must have 'location' and 'coordinates' keys)
            search_location: Search location string (city, state, zipcode, or "Remote")
            radius_miles: Radius in miles (None = no radius, all jobs included)
            
        Returns:
            Filtered list of job dictionaries with 'distance_miles' added
        """
        # Handle Remote
        if search_location.strip().lower() == 'remote':
            logger.info("Remote search - including all jobs regardless of location")
            for job in jobs:
                job['distance_miles'] = None
                job['location_match'] = 'remote'
            return jobs
        
        # Parse search location
        search_coords = self.parse_location(search_location)
        if search_coords is None:
            logger.warning(f"Could not parse location: {search_location}. Including all jobs.")
            for job in jobs:
                job['distance_miles'] = None
                job['location_match'] = 'unknown'
            return jobs
        
        filtered_jobs = []
        
        for job in jobs:
            # Handle Remote jobs (always include)
            if 'remote' in job['location'].lower():
                job['distance_miles'] = None
                job['location_match'] = 'remote'
                filtered_jobs.append(job)
                continue
            
            # Try to get job coordinates
            job_coords = job.get('coordinates')
            if not job_coords:
                # Try to parse job location
                job_coords = self.parse_location(job['location'])
            
            if job_coords is None:
                # Could not determine job location, include it
                job['distance_miles'] = None
                job['location_match'] = 'unknown'
                filtered_jobs.append(job)
                continue
            
            # Calculate distance
            distance = self.haversine_distance(
                search_coords[0], search_coords[1],
                job_coords[0], job_coords[1]
            )
            job['distance_miles'] = round(distance, 1)
            
            # Check radius constraint
            if radius_miles is None or distance <= radius_miles:
                job['location_match'] = 'within_radius'
                filtered_jobs.append(job)
            else:
                job['location_match'] = 'outside_radius'
        
        logger.info(
            f"Filtered {len(jobs)} jobs to {len(filtered_jobs)} within "
            f"{radius_miles} miles of {search_location}"
        )
        
        return filtered_jobs
    
    def add_coordinates_to_jobs(
        self,
        jobs: List[Dict[str, Any]]
    ) -> List[Dict[str, Any]]:
        """
        Add coordinates to all jobs based on their location string.
        
        Args:
            jobs: List of job dictionaries with 'location' key
            
        Returns:
            List of jobs with 'coordinates' added (or None if not found)
        """
        for job in jobs:
            if 'coordinates' not in job or job['coordinates'] is None:
                coords = self.parse_location(job['location'])
                job['coordinates'] = coords
        
        return jobs
    
    def get_location_stats(self, jobs: List[Dict[str, Any]]) -> Dict[str, Any]:
        """
        Get statistics about job locations in the results.
        
        Args:
            jobs: List of job dictionaries with 'location' key
            
        Returns:
            Dictionary with location statistics
        """
        locations = {}
        remote_count = 0
        
        for job in jobs:
            if 'remote' in job['location'].lower():
                remote_count += 1
            else:
                loc = job['location']
                locations[loc] = locations.get(loc, 0) + 1
        
        # Sort by count
        sorted_locations = sorted(locations.items(), key=lambda x: x[1], reverse=True)
        
        return {
            'total_jobs': len(jobs),
            'remote_jobs': remote_count,
            'on_site_jobs': len(jobs) - remote_count,
            'unique_locations': len(locations),
            'top_locations': sorted_locations[:5],
        }


# Convenience functions for direct use

def parse_location(location_str: str) -> Optional[Tuple[float, float]]:
    """Parse location string to coordinates."""
    service = LocationService()
    return service.parse_location(location_str)


def calculate_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Calculate distance between two coordinates in miles."""
    return LocationService.haversine_distance(lat1, lon1, lat2, lon2)


def filter_jobs_by_radius(
    jobs: List[Dict[str, Any]],
    search_location: str,
    radius_miles: Optional[int] = None
) -> List[Dict[str, Any]]:
    """Filter jobs by distance from search location."""
    service = LocationService()
    return service.filter_jobs_by_radius(jobs, search_location, radius_miles)
