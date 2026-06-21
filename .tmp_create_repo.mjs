const resp = await fetch('https://api.github.com/user/repos', {
  method: 'POST',
  headers: {
    'Authorization': `token ${process.env.GITHUB_TOKEN}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    name: 'aif-router-placement-e0db6d3f',
    description: 'Improve Router Placement',
    private: false
  })
});
const data = await resp.json();
console.log(`Status: ${resp.status}`);
console.log(`Repo: ${data.full_name || 'N/A'}`);
if (data.message && resp.status !== 201) console.log(`Message: ${data.message}`);
if (data.errors) console.log(`Errors: ${JSON.stringify(data.errors)}`);
