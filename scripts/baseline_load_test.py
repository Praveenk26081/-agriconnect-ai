import asyncio
import json
import os
import statistics
import time
from typing import Dict, List
import httpx

# CONFIGURATION (overridable via environment variables)
BASE_URL_API = os.getenv("BASE_URL_API", "http://127.0.0.1:8000").rstrip("/")
BASE_URL_AI = os.getenv("BASE_URL_AI", "http://127.0.0.1:8001").rstrip("/")
AUTH_TOKEN = os.getenv("AUTH_TOKEN", "")
CONCURRENT_USERS = int(os.getenv("CONCURRENT_USERS", "100"))
DURATION_SECONDS = int(os.getenv("DURATION_SECONDS", "60"))

PUBLIC_ENDPOINTS = [
    {"url": f"{BASE_URL_API}/", "method": "GET", "auth": False},
    {"url": f"{BASE_URL_API}/api/v1/weather/forecast", "method": "GET", "auth": False},
    {"url": f"{BASE_URL_API}/api/v1/marketplace/products", "method": "GET", "auth": False},
    {"url": f"{BASE_URL_API}/api/v1/labour/jobs", "method": "GET", "auth": False},
    {"url": f"{BASE_URL_API}/api/v1/community/posts", "method": "GET", "auth": False},
    {"url": f"{BASE_URL_API}/api/v1/govt/schemes", "method": "GET", "auth": False},
    {"url": f"{BASE_URL_AI}/", "method": "GET", "auth": False},
]

AUTH_ENDPOINTS = [
    {"url": f"{BASE_URL_API}/api/v1/dashboard/metrics", "method": "GET", "auth": True},
    {"url": f"{BASE_URL_API}/api/v1/dashboard/tasks", "method": "GET", "auth": True},
    {"url": f"{BASE_URL_API}/api/v1/settings/preferences", "method": "GET", "auth": True},
    {"url": f"{BASE_URL_API}/api/v1/settings/iot-devices", "method": "GET", "auth": True},
]

ENDPOINTS = PUBLIC_ENDPOINTS + (AUTH_ENDPOINTS if AUTH_TOKEN else [])

latencies: List[float] = []
status_codes: Dict[int, int] = {}
errors_count = 0
total_requests = 0


async def worker(worker_id: int, stop_time: float, client: httpx.AsyncClient):
    global errors_count, total_requests
    endpoint_idx = worker_id % len(ENDPOINTS)
    headers = {"Authorization": f"Bearer {AUTH_TOKEN}"} if AUTH_TOKEN else {}

    while time.time() < stop_time:
        ep = ENDPOINTS[endpoint_idx]
        start = time.perf_counter()
        try:
            res = await client.get(
                ep["url"],
                headers=headers if ep["auth"] else None,
                timeout=5.0,
            )
            latency_ms = (time.perf_counter() - start) * 1000.0
            latencies.append(latency_ms)
            total_requests += 1
            status_codes[res.status_code] = status_codes.get(res.status_code, 0) + 1
        except Exception:
            errors_count += 1
            total_requests += 1

        await asyncio.sleep(0.02)
        endpoint_idx = (endpoint_idx + 1) % len(ENDPOINTS)


async def run_load_test():
    print("=" * 60)
    print(f"  AGRICONNECT AI - BASELINE LOAD TEST ({CONCURRENT_USERS} CONCURRENT USERS)")
    print("=" * 60)
    print(f"• Target Concurrency: {CONCURRENT_USERS} Virtual Users")
    print(f"• Test Duration:      {DURATION_SECONDS} seconds")
    print(f"• Target Gateways:    {BASE_URL_API} & {BASE_URL_AI}")
    print(f"• Active Endpoints:   {len(ENDPOINTS)} ({'with AUTH_TOKEN' if AUTH_TOKEN else 'public endpoints only'})")
    print("Running baseline load test... Please wait...\n")

    start_time = time.time()
    stop_time = start_time + DURATION_SECONDS

    limits = httpx.Limits(max_keepalive_connections=200, max_connections=300)
    async with httpx.AsyncClient(limits=limits) as client:
        tasks = [worker(i, stop_time, client) for i in range(CONCURRENT_USERS)]
        await asyncio.gather(*tasks)

    total_time = time.time() - start_time
    rps = total_requests / total_time if total_time > 0 else 0.0

    print("=" * 60)
    print("                 LOAD TEST EXECUTION RESULTS")
    print("=" * 60)
    print(f"Total Requests Processed:  {total_requests:,}")
    print(f"Actual Duration:           {total_time:.2f} seconds")
    print(f"Requests Per Second (RPS): {rps:.2f} req/sec")
    print(f"Success Rate:              {((total_requests - errors_count) / max(1, total_requests)) * 100:.2f}%")
    print(f"Total Failed Requests:     {errors_count}")
    print("-" * 60)
    print("HTTP STATUS CODES BREAKDOWN:")
    for code, count in sorted(status_codes.items()):
        print(f"  HTTP {code}: {count:,} requests ({(count / max(1, total_requests)) * 100:.1f}%)")
    print("-" * 60)

    metrics = {}
    if latencies:
        sorted_lat = sorted(latencies)
        p95_idx = min(len(sorted_lat) - 1, int(0.95 * len(sorted_lat)))
        metrics = {
            "min_ms": round(min(sorted_lat), 2),
            "avg_ms": round(statistics.mean(sorted_lat), 2),
            "p50_ms": round(statistics.median(sorted_lat), 2),
            "p95_ms": round(sorted_lat[p95_idx], 2),
            "max_ms": round(max(sorted_lat), 2),
        }
        print("RESPONSE TIME / LATENCY METRICS:")
        print(f"  • Fastest Response (Min): {metrics['min_ms']:.2f} ms")
        print(f"  • Average Latency:        {metrics['avg_ms']:.2f} ms")
        print(f"  • Median Latency (P50):   {metrics['p50_ms']:.2f} ms")
        print(f"  • 95th Percentile (P95):  {metrics['p95_ms']:.2f} ms")
        print(f"  • Slowest Response (Max): {metrics['max_ms']:.2f} ms")
    print("=" * 60)

    os.makedirs("Test Results/Load", exist_ok=True)
    with open("Test Results/Load/baseline-load-results.json", "w", encoding="utf-8") as f:
        json.dump(
            {
                "virtual_users": CONCURRENT_USERS,
                "duration_seconds": round(total_time, 2),
                "total_requests": total_requests,
                "errors_count": errors_count,
                "rps": round(rps, 2),
                "status_codes": status_codes,
                "latency_ms": metrics,
            },
            f,
            indent=2,
        )


if __name__ == "__main__":
    asyncio.run(run_load_test())
