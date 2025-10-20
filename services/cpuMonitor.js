const pidusage = require('pidusage');
require('dotenv').config();

class CPUMonitor {
  constructor() {
    this.isMonitoring = false;
    this.checkInterval = parseInt(process.env.CPU_CHECK_INTERVAL) || 5000; // Check every 5 seconds
    this.cpuThreshold = parseFloat(process.env.CPU_THRESHOLD) || 0.7; // 70% threshold
  }

  startMonitoring() {
    if (this.isMonitoring) {
      console.log('CPU monitoring is already running');
      return;
    }

    console.log('Starting CPU monitoring service...');
    this.isMonitoring = true;

    const monitor = async () => {
      try {
        const stats = await pidusage(process.pid);
        const cpuPercent = stats.cpu / 100; // Convert to decimal
        const timestamp = new Date().toISOString();
        
        console.log(`[${timestamp}] CPU Usage: ${stats.cpu.toFixed(2)}%`);

        if (cpuPercent > this.cpuThreshold) {
          console.error(`[${timestamp}] CRITICAL: CPU usage exceeded threshold!`);
          console.error(`CPU Usage: ${stats.cpu.toFixed(2)}% (Threshold: ${(this.cpuThreshold * 100).toFixed(2)}%)`);
          console.error('Initiating server restart...');
          
          // Log critical event before restart
          setTimeout(() => {
            console.error('Server restarting due to high CPU usage...');
            process.exit(1);
          }, 1000);
        }
      } catch (error) {
        console.error('Error monitoring CPU:', error);
      }
    };

    // Start monitoring
    this.monitorInterval = setInterval(monitor, this.checkInterval);
    
    // Initial check
    monitor();
  }

  stopMonitoring() {
    if (this.monitorInterval) {
      clearInterval(this.monitorInterval);
      this.monitorInterval = null;
    }
    this.isMonitoring = false;
    console.log('CPU monitoring stopped');
  }

  getStatus() {
    return {
      isMonitoring: this.isMonitoring,
      checkInterval: this.checkInterval,
      cpuThreshold: this.cpuThreshold
    };
  }

  updateThreshold(newThreshold) {
    if (newThreshold >= 0 && newThreshold <= 1) {
      this.cpuThreshold = newThreshold;
      console.log(`CPU threshold updated to ${(newThreshold * 100).toFixed(2)}%`);
    } else {
      throw new Error('CPU threshold must be between 0 and 1');
    }
  }
}

module.exports = new CPUMonitor();
