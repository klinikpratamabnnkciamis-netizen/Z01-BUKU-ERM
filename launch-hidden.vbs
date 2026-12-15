Set fso = CreateObject("Scripting.FileSystemObject")
Set shell = CreateObject("WScript.Shell")
dir = fso.GetParentFolderName(WScript.ScriptFullName)
shell.CurrentDirectory = dir

' Auto-update dari GitHub secara hidden jika folder .git ada
If fso.FolderExists(dir & "\.git") Then
  shell.Run "cmd /c git pull --ff-only >nul 2>&1", 0, True
End If

' Jalankan Node.js server secara hidden (0 = hidden, False = async)
' Cek dulu apakah port 3000 sudah aktif agar tidak dobel
checkCmd = "powershell -NoProfile -Command ""try { (Invoke-WebRequest -UseBasicParsing -Uri 'http://127.0.0.1:3000/api/health' -TimeoutSec 1) | Out-Null; exit 0 } catch { exit 1 }"""
alreadyRunning = shell.Run(checkCmd, 0, True)

If alreadyRunning <> 0 Then
  shell.Run "cmd /c node """ & dir & "\server.js"" > """ & dir & "\server.log"" 2>&1", 0, False
  WScript.Sleep 1200
End If

' Buka aplikasi di browser default
shell.Run "http://127.0.0.1:3000", 1, False
