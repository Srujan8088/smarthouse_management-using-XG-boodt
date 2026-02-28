from passlib.context import CryptContext

# Password hashing configuration
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def hash_password(password: str) -> str:
    """Hash a password for storing."""
    return pwd_context.hash(password)

def verify(plain_password: str, hashed_password: str) -> bool:
    """Verify a stored password against one provided by user"""
    return pwd_context.verify(plain_password, hashed_password)

def format_energy_usage(energy_wh: float) -> dict:
    """Format energy usage into different units"""
    return {
        'wh': energy_wh,
        'kwh': energy_wh / 1000,
        'mj': energy_wh * 0.0036,
        'btu': energy_wh * 3.412
    }

def calculate_energy_cost(energy_kwh: float, rate_per_kwh: float = 0.12) -> float:
    """Calculate energy cost based on consumption and rate"""
    return round(energy_kwh * rate_per_kwh, 2)

def calculate_efficiency(actual_consumption: float, expected_consumption: float) -> float:
    """Calculate efficiency percentage (0-100)"""
    if expected_consumption <= 0:
        return 0
    efficiency = (1 - (actual_consumption / expected_consumption)) * 100
    return max(0, min(100, round(efficiency, 2)))

def generate_energy_insights(usage_data: list) -> dict:
    """Generate insights from energy usage data"""
    if not usage_data:
        return {}
        
    total_energy = sum(entry['energy_consumed'] for entry in usage_data)
    avg_energy = total_energy / len(usage_data)
    peak_usage = max(entry['energy_consumed'] for entry in usage_data)
    
    return {
        'total_energy_kwh': round(total_energy, 2),
        'average_daily_energy_kwh': round(avg_energy, 2),
        'peak_energy_kwh': round(peak_usage, 2),
        'estimated_annual_cost': round(total_energy * 365 * 0.12, 2),  # Assuming $0.12/kWh
        'savings_opportunity': round(total_energy * 0.15, 2)  # 15% potential savings
    }
