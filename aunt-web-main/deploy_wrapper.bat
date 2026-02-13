@echo off
echo Starting Deployment... > deploy.log
call npx firebase deploy --only hosting >> deploy.log 2>&1
echo Deployment Finished >> deploy.log
exit /b %errorlevel%
