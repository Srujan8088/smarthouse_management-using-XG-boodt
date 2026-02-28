@echo off
echo Setting up SmartHouse AI Backend Environment...
echo.

REM Create virtual environment
echo Creating virtual environment...
python -m venv smarthouse_env

REM Activate virtual environment
echo Activating virtual environment...
call smarthouse_env\Scripts\activate.bat

REM Install required packages
echo Installing required packages...
pip install fastapi uvicorn pandas numpy scikit-learn xgboost streamlit python-multipart

echo.
echo Backend environment setup complete!
echo.
echo To activate the environment in the future, run:
echo smarthouse_env\Scripts\activate.bat
echo.
echo Then you can run your FastAPI server with:
echo python api_server.py
echo.
pause
