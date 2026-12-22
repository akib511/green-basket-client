import fs from 'fs';
const f='src/app/admin/dashboard/orders/page.tsx';
let t=fs.readFileSync(f,'utf8');
function r(a,b){ if(!t.includes(a)) throw new Error('NOT FOUND:'+a.slice(0,60)); t=t.replace(a,b); }
r(`import { apiFetch } from "@/lib/api-fetch";\n`,`import { apiFetch } from "@/lib/api-fetch";\nimport { showToast } from "@/lib/toast";\n`);
r(`      alert(\n        err instanceof Error\n          ? err.message\n          : "Unable to load order details"\n      );`,`      const message = err instanceof Error ? err.message : "Unable to load order details";\n      showToast.error("Failed to load order details", message);`);
r(`  const exportOrders = () => {\n    if (orders.length === 0) return;`,`  const exportOrders = () => {\n    if (orders.length === 0) {\n      showToast.info("No orders to export");\n      return;\n    }`);
r(`    document.body.removeChild(link);\n    URL.revokeObjectURL(url);\n  };`,`    document.body.removeChild(link);\n    URL.revokeObjectURL(url);\n    showToast.success("Orders exported", \`\${orders.length} orders exported to CSV.\`);\n  };`);
r(`      setError(\n        err instanceof Error ? err.message : "Failed to load orders."\n      );`,`      const message = err instanceof Error ? err.message : "Failed to load orders.";\n      setError(message);\n      showToast.error("Failed to load orders", message);`);
fs.writeFileSync(f,t,'utf8');
console.log('ok');
