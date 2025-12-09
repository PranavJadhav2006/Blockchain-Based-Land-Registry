document.addEventListener('DOMContentLoaded', function () {
  const loginForm = document.getElementById('loginForm');
  const loginTab = document.getElementById('loginTab');
  const registerTab = document.getElementById('registerTab');
  const registerForm = document.getElementById('registerForm');

  // Only execute login.js logic if loginForm exists (i.e., we are on login.html)
  if (loginForm) {
    const loginRoleButtons = document.querySelectorAll('.login-role');
    const registerRoleButtons = document.querySelectorAll('.register-role');

    let loginRole = 'user'; // default
    let registerRole = 'user'; // default

    // Tabs Switching
    loginTab.addEventListener("click", () => {
      loginTab.classList.add("active");
      registerTab.classList.remove("active");
      loginForm.classList.add("active");
      registerForm.classList.remove("active");
    });

    registerTab.addEventListener("click", () => {
      registerTab.classList.add("active");
      loginTab.classList.remove("active");
      registerForm.classList.add("active");
      loginForm.classList.remove("active");
    });

    // Role selection
    document.querySelectorAll(".role-toggle button").forEach(btn => {
      btn.addEventListener("click", () => {
        btn.parentElement.querySelectorAll("button").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
      });
    });

    // Role toggle for login
    loginRoleButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        loginRoleButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        loginRole = btn.dataset.role;
      });
    });

    // Role toggle for register
    registerRoleButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        registerRoleButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        registerRole = btn.dataset.role;
      });
    });

    // Handle login
    loginForm.addEventListener('submit', async function (e) {
      e.preventDefault();
      const email = document.getElementById('loginEmail').value;
      const password = document.getElementById('loginPassword').value;

      try {
        const response = await fetch('http://localhost:8081/api/auth/login', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ email, password })
        });

        if (response.ok) {
          const data = await response.json();
          
          if (data.userRole !== loginRole) {
              alert(`You are registered as ${data.userRole}. Please log in with the correct role.`);
              return;
          }

          localStorage.setItem('isLoggedIn', 'true');
          localStorage.setItem('userRole', data.userRole);
          localStorage.setItem('userEmail', data.userEmail);
          localStorage.setItem('userName', data.userName);
          localStorage.setItem('walletAddress', data.userWalletAddress);
          localStorage.setItem('jwtToken', data.token);
          window.location.href = 'dashboard.html';
        } else {
          const error = await response.text();
          alert(`Login failed: ${error}`);
        }
      } catch (error) {
        console.error('Login error:', error);
        alert('An error occurred during login. Please try again.');
      }
    });

    // Handle register
    registerForm.addEventListener('submit', async function (e) {
      e.preventDefault();
      const username = document.getElementById('registerName').value;
      const email = document.getElementById('registerEmail').value;
      const walletAddress = document.getElementById('registerWallet').value;
      const password = document.getElementById('registerPassword').value;
      const confirm = document.getElementById('registerConfirm').value;

      if (!username || !email || !walletAddress || !password || !confirm) {
        alert('Please fill in all fields.');
        return;
      }

      if (password !== confirm) {
        alert('Passwords do not match.');
        return;
      }

      try {
        const response = await fetch('http://localhost:8081/api/auth/signup', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ username, email, walletAddress, password, role: registerRole })
        });

        if (response.ok) {
          const data = await response.json(); // Parse JSON response
          // Store token and user data after successful signup
          localStorage.setItem('isLoggedIn', 'true');
          localStorage.setItem('userRole', data.userRole);
          localStorage.setItem('userEmail', data.userEmail);
          localStorage.setItem('userName', data.userName);
          localStorage.setItem('walletAddress', data.userWalletAddress);
          localStorage.setItem('jwtToken', data.token);

          alert('Registration successful!');
          window.location.href = 'dashboard.html'; // Redirect to dashboard
        } else {
          const error = await response.text();
          alert(`Registration failed: ${error}`);
        }
      } catch (error) {
        console.error('Registration error:', error);
        alert('An error occurred during registration. Please try again.');
      }
    });
  }
});