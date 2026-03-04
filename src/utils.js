// Utility functions

// Function to log memory usage
function logMemoryUsage() {
    const memoryUsage = process.memoryUsage();
    console.log('Memory Usage:', {
        rss: `${(memoryUsage.rss / 1024 / 1024).toFixed(2)} MB`,
        heapTotal: `${(memoryUsage.heapTotal / 1024 / 1024).toFixed(2)} MB`,
        heapUsed: `${(memoryUsage.heapUsed / 1024 / 1024).toFixed(2)} MB`,
        external: `${(memoryUsage.external / 1024 / 1024).toFixed(2)} MB`,
    });
}

module.exports = { logMemoryUsage };