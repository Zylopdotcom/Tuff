import { q, type LessonBook } from './types'

const book: LessonBook = {
  // ---------- Linux & the command line ----------
  '0:1': {
    say: `The terminal lets you control a computer by typing. Most servers have no windows or mouse at all, so this is a basic skill in security.

Three commands tell you where you are: pwd shows the current folder, ls lists what's in it, and cd moves to another one. mkdir makes a folder, touch an empty file, cp copies, mv moves or renames, and rm deletes. Careful: rm has no recycle bin.`,
    code: `pwd                       # where am I?   /home/mona
ls -la                    # list everything, also hidden files
mkdir photos              # make a folder
cd photos                 # go into it
touch cat.txt             # make an empty file
cp cat.txt copy.txt       # copy it
mv copy.txt dog.txt       # rename it
rm cat.txt                # delete it, for good
cd ..                     # one folder up`,
    tip: `No Linux yet? On Windows, open PowerShell as administrator and type wsl --install. On a Mac, the Terminal app works. Press Tab to complete a name, and the up arrow to repeat a command.`,
    quiz: [
      q('Which command shows the folder you are in?', ['pwd', 'ls', 'cd', 'mv'], 'pwd stands for "print working directory".'),
      q('What does mv old.txt new.txt do?', ['Renames the file', 'Copies the file', 'Compares two files', 'Deletes old.txt and makes an empty new.txt'], 'mv moves. Moving a file to a new name in the same folder is renaming.'),
      q('What is special about rm?', ['Deleted files don\'t go to a recycle bin', 'It only removes empty files', 'It always asks before it deletes something', 'It can be undone with rm -u'], 'Read the command twice before you press Enter.'),
    ],
  },
  '0:2': {
    say: `Every file in Linux has an owner and a group, and three permissions: read (r), write (w) and execute (x), which means "run it as a program".

ls -l shows them as nine letters: first the owner, then the group, then everyone else. chmod changes them, often with numbers: read is 4, write is 2, execute is 1, and you add them up. So 6 means read and write, and 7 means everything. Weak permissions are a classic way for attackers to get in.`,
    code: `$ ls -l
-rw-r--r-- 1 mona staff  120 notes.txt
 |  |  |
 |  |  everyone else: read
 |  group: read
 owner: read and write

chmod 644 notes.txt    # owner reads and writes, others read
chmod 755 backup.sh    # everyone may run it, only the owner changes it
chmod u+x script.sh    # u = owner, +x = may run
sudo chown omar notes.txt   # give the file to omar`,
    tip: `"Readable only by its owner" means the group and everyone else get 0. Then check the result with ls -l: the last six places should be dashes.`,
    quiz: [
      q('What does chmod 600 secret.txt do?', ['Only the owner can read and write it', 'Everyone can read it', 'Only the owner can run it', 'It deletes the file after 600 seconds'], '6 is read and write for the owner. The two zeros give nothing to the others.'),
      q('In -rwxr-x---, what may "everyone else" do?', ['Nothing', 'Read', 'Read and run', 'Write'], 'The last three places are ---, so no permissions at all.'),
      q('Which number means read and execute?', ['5', '6', '3', '7'], 'Read is 4, execute is 1, together 5.'),
    ],
  },
  '0:3': {
    say: `Linux is made for many users. root is the administrator who may do everything. Normal users borrow that power for one command with sudo. Good security gives every user and program only the rights it needs.

Every running program is a process with a number, its PID. ps and top show them, and kill asks one to stop. When you investigate a hacked computer, strange processes are among the first things you look for.`,
    code: `whoami                  # which user am I?
id                      # my user and groups
ps aux                  # all running processes
ps aux | grep firefox   # only the lines with firefox
top                     # live view, press q to leave

sleep 500 &             # start something harmless in the background
pgrep sleep             # find its PID, for example 4312
kill 4312               # ask it to stop
kill -9 4312            # force it, only if it refuses`,
    tip: `Practice on the harmless sleep command from the example: start it, find its PID, stop it, and check that it's gone. Never stop processes you don't know.`,
    quiz: [
      q('What is a PID?', ['The number of a running process', 'A user\'s password', 'The number of programs on the computer', 'A type of virus'], 'Each process gets its own number, and kill uses it.'),
      q('Why not work as root all the time?', ['One mistake or attack could damage everything', 'root is slower', 'root can\'t open files', 'root can only be used by one person at the same time'], 'This is called the principle of least privilege.'),
      q('What is the difference between kill and kill -9?', ['kill asks politely, -9 forces it', 'kill stops 1 process, -9 stops 9', '-9 waits 9 seconds', 'There is none'], 'With a normal kill the program can still save its work.'),
    ],
  },
  '0:4': {
    say: `Logs can have millions of lines. grep shows only the lines that contain the text you look for. With -i it ignores capital letters, with -n it shows line numbers, and with -c it counts the lines.

The pipe | sends the output of one command into the next one. Small tools chained like this can answer big questions in seconds, such as "which address failed to log in most often?"`,
    code: `grep "Failed" auth.log              # lines with Failed
grep -i "admin" auth.log            # Admin, ADMIN, admin...

cat auth.log | grep "Failed" | wc -l    # how many lines?

# Which addresses fail most often?
grep "Failed" auth.log | grep -oE "from [0-9.]+" | sort | uniq -c | sort -rn | head -3
#  lines with Failed  |  only the address  |  sorted  |  counted  |  most first  |  top 3`,
    tip: `You can do it with one command or with a pipe into wc -l. To practice, make a small file: echo "error: disk full" >> app.log adds a line to it.`,
    quiz: [
      q('What does the | sign do?', ['Sends the output of one command to the next', 'Runs the second command only if the first one fails', 'Saves the output to a file', 'Stops the command'], 'To save to a file you use > instead.'),
      q('What does grep -c "404" access.log show?', ['How many lines contain 404', 'The line number 404', 'All lines except those with 404', 'A copy of the file'], '-c counts the matching lines.'),
      q('What does wc -l count?', ['Lines', 'Letters', 'Files', 'Errors'], 'wc stands for word count, and -l means lines.'),
    ],
  },
  '0:5': {
    say: `If you type the same commands again and again, put them in a file: that's a script. The first line, #!/bin/bash, says which program should run it. Make it executable once with chmod +x, then start it with ./name.sh.

Variables have no spaces around the = sign, and you read them with a $. Put "quotes" around variables, or names with spaces will break your script. $1 is the first word typed after the script's name.`,
    code: `#!/bin/bash
# check.sh: is this website up?     usage: ./check.sh example.com

site="$1"
if [ -z "$site" ]; then
    echo "Usage: ./check.sh <site>"
    exit 1
fi

today=$(date +%Y-%m-%d)
if curl -s -o /dev/null "https://$site"; then
    echo "$today $site is up"
else
    echo "$today $site is DOWN"
fi`,
    tip: `tar -czf backup.tar.gz myfolder packs a folder into one file. Put the date in the name, so each backup gets its own file. Then test it: a backup you never restored is only a hope.`,
    quiz: [
      q('What does #!/bin/bash at the top do?', ['Says which program runs the script', 'It is a comment with no effect', 'Deletes the old script', 'Makes the script faster'], 'It is called a shebang.'),
      q('Which line sets a variable correctly in bash?', ['name="Mona"', 'name = "Mona"', '$name="Mona"', 'let name: "Mona"'], 'No spaces around =, and no $ when you set it.'),
      q('./backup.sh says "Permission denied". What is missing?', ['chmod +x backup.sh', 'A faster computer', 'sudo rm backup.sh', 'A .txt ending'], 'The file does not have the execute permission yet.'),
    ],
  },

  // ---------- Networking fundamentals ----------
  '1:1': {
    say: `Every device on a network has an IP address, a bit like a postal address. When you open a website, your data is cut into small packets. Each one carries the address it goes to, and routers pass it on from network to network until it arrives.

At home, your devices have private addresses such as 192.168.1.5, which only work inside. Your router has one public address and speaks to the internet for all of you.`,
    code: `ip addr                     # my addresses (Windows: ipconfig)
ping -c 4 example.com       # does it answer, and how fast?
traceroute example.com      # every router on the way (Windows: tracert)

#  1  192.168.1.1      2 ms     my router
#  2  10.20.0.1       11 ms     my internet provider
#  3  ...
#  9  203.0.113.50    85 ms     the website

curl ifconfig.me            # my public address`,
    tip: `Compare the two addresses: the one from ip addr and the public one. Lines with * * * in traceroute are routers that choose not to answer, which is normal.`,
    quiz: [
      q('What does a router do?', ['Passes packets on towards their destination', 'Stores websites', 'Creates IP addresses for the whole internet', 'Checks files for viruses'], 'It connects networks and picks the next step for every packet.'),
      q('Which one is a private address?', ['192.168.1.20', '8.8.8.8', '142.250.1.100', '1.1.1.1'], 'Addresses starting with 192.168 only work inside a local network.'),
      q('What does ping tell you?', ['Whether a machine answers, and how fast', 'Which websites you visited', 'The password of the router', 'Which programs are running on that machine'], 'Some machines are set to ignore pings, so no answer does not always mean "off".'),
    ],
  },
  '1:2': {
    say: `One computer can offer many services. Ports keep them apart: if the IP address is a building, the port is the door number, from 1 to 65535. Common services use well-known numbers, such as 443 for secure websites.

A protocol is the language spoken behind the door. TCP underneath makes sure everything arrives in order. UDP is faster but doesn't check, which is fine for calls and games. Every open port is a possible way in, so close what you don't need.`,
    code: `20/21  FTP     files, old and not encrypted
25     SMTP    sending email
3306   MySQL   database, should never face the internet
3389   RDP     Windows remote desktop, often attacked

# which ports are open on my own machine?
ss -tuln

# LISTEN  0.0.0.0:3306     anyone can reach it   (bad for a database)
# LISTEN  127.0.0.1:3306   only this computer    (good)`,
    tip: `The four you need: web without and with encryption, remote login, and names to addresses. Look up their numbers and learn them by heart: you'll see them every day.`,
    quiz: [
      q('What is a port?', ['A number that tells services on one machine apart', 'A cable', 'The address that a router gives to every new computer', 'A kind of virus'], 'IP address plus port leads to one service on one machine.'),
      q('Which port does HTTPS use?', ['443', '80', '22', '53'], '80 is HTTP without encryption, 22 is SSH, 53 is DNS.'),
      q('Why close ports you don\'t use?', ['Each open service is a possible way in', 'It makes the internet faster', 'Open ports use up data', 'A computer may only have 10 open ports at once'], 'Security people call this reducing the attack surface.'),
    ],
  },
  '1:3': {
    say: `People remember names, computers need numbers. DNS, the Domain Name System, translates example.com into an IP address. Your computer asks a DNS server before almost every connection.

A domain has several kinds of records. A holds an IPv4 address, AAAA an IPv6 address, MX says where its email goes, and TXT holds notes, often to prove that email is genuine. Attackers abuse DNS too: a fake answer can send you to a fake bank.`,
    code: `dig example.com A +short        # the address
dig example.com MX +short       # its mail servers
dig example.com TXT +short      # notes, such as SPF for email
dig example.com NS +short       # who answers for this domain

nslookup example.com            # works on Windows too

dig @1.1.1.1 example.com        # ask a specific DNS server`,
    tip: `Choose a big domain, like wikipedia.org, and look at A, MX and NS. DNS records are public, so looking them up is allowed. Is dig missing? sudo apt install dnsutils.`,
    quiz: [
      q('What does DNS do?', ['Turns names into IP addresses', 'Encrypts the websites you visit', 'Blocks viruses', 'Sends emails'], 'It works like the phone book of the internet.'),
      q('Which record says where a domain\'s email goes?', ['MX', 'A', 'AAAA', 'NS'], 'MX stands for mail exchange.'),
      q('What could an attacker do by faking a DNS answer?', ['Send you to a copy of your bank\'s website', 'Break your screen', 'Read your old emails directly', 'Read all files that are stored on your computer'], 'You typed the right name, but got the wrong address. HTTPS helps, because the fake site has no valid certificate.'),
    ],
  },
  '1:4': {
    say: `HTTP is the language of the web. The browser sends a request: a method, an address and some headers. The server answers with a status code, its own headers and the content.

The first digit of the code says it all: 2 is OK, 3 means "look over there", 4 is a mistake in the request, 5 is a problem on the server. HTTPS is the same conversation, but encrypted, so nobody on the way can read or change it.`,
    code: `$ curl -i https://example.com

HTTP/2 200                              <- status: OK
content-type: text/html                 <- what it is
content-length: 1256                    <- how big
strict-transport-security: max-age=...  <- always use HTTPS
set-cookie: id=abc; Secure; HttpOnly    <- a safer cookie

<!doctype html>...

curl -I https://example.com    # only the headers
# 404 not found   403 not allowed   500 the server failed`,
    tip: `Look for headers that tell you about the server, like server: nginx. Then ask for a page that doesn't exist, and see which status code you get.`,
    quiz: [
      q('What does the status code 403 mean?', ['You are not allowed to see this', 'The page was not found', 'Everything is fine', 'The server crashed'], '404 is not found, 200 is OK, 500 is a server error.'),
      q('What does HTTPS add to HTTP?', ['Encryption between you and the server', 'More colors', 'A faster server', 'Protection against every attack'], 'It protects the data on its way. The site itself can still have weaknesses.'),
      q('What does curl -I do?', ['Shows only the response headers', 'Installs curl', 'Shows only the images of the page', 'Ignores errors'], 'Small i shows the headers and the content, big I only the headers.'),
    ],
  },
  '1:5': {
    say: `Wireshark records the packets that pass through your network card and shows what's inside. It's the magnifying glass of networking: you can see every DNS question, every connection, and every password that someone sent without encryption.

A capture quickly has thousands of packets, so filters matter. One rule comes first: only capture your own traffic, or a network whose owner has clearly allowed it. Secretly reading other people's traffic is a crime in most countries.`,
    code: `1. Open Wireshark and double-click your network (Wi-Fi or eth0)
2. Open a website in the browser
3. Press the red square to stop

Filters to try:
  dns                        only DNS
  http                       web pages without encryption
  tcp.port == 443            HTTPS (you see it, but can't read it)
  ip.addr == 192.168.1.5     one device

Right-click a packet > Follow > TCP Stream
  shows the whole conversation`,
    tip: `Use the filter dns, open a site you haven't visited today, and look for "Standard query" in the Info column. Click it: which name was asked for? The answer comes one or two lines below.`,
    quiz: [
      q('Which traffic may you capture?', ['Your own, or with the owner\'s permission', 'Anyone\'s on public Wi-Fi', 'Your neighbor\'s, if they don\'t notice', 'Any, as long as you don\'t publish it'], 'Without permission it is illegal almost everywhere.'),
      q('Which filter shows only DNS packets?', ['dns', 'port 80', 'find dns', 'names'], 'Wireshark filters use the protocol name in small letters.'),
      q('You capture a login over HTTPS. What can you see?', ['That there was a connection, but not the password', 'The password, but only if you use the right filter', 'Nothing at all', 'The user\'s screen'], 'The content is encrypted. Over plain HTTP the password would be readable.'),
    ],
  },

  // ---------- Python for security ----------
  '2:1': {
    say: `Security work has a lot of repetition: check 500 passwords, read 200 logs. Python does it in seconds, which is why it's the most used language in the field.

You need four things to start. Variables store values. if makes decisions. for repeats something for every item. And def gives a name to a few steps, so you can use them again. The lines inside each block are pushed in by 4 spaces.`,
    code: `def is_private(address):
    return address.startswith("192.168.") or address.startswith("10.")

addresses = ["192.168.1.7", "8.8.8.8", "10.0.0.3"]

for address in addresses:
    if is_private(address):
        print(address, "is inside our network")
    else:
        print(address, "is outside")

print(len("192.168.1.7"))    # 11 characters`,
    tip: `len() counts the characters of a text, and >= means "at least". For practice invent a password: never type a real one into code.`,
    quiz: [
      q('What does len("hunter2") give?', ['7', '6', '"hunter2"', '2'], 'It counts every character, including the digit.'),
      q('What does this print?\n\nfor port in [22, 80]:\n    print("Port", port)', ['Port 22, then Port 80', 'Port 22 only', 'Port [22, 80]', 'An error'], 'The loop runs once for each item in the list.'),
      q('Which one checks "at least 12 characters"?', ['if len(password) >= 12:', 'if len(password) > 12:', 'if password >= 12:', 'if len(password) = 12:'], '>= includes 12 itself. > would reject a password of exactly 12.'),
    ],
  },
  '2:2': {
    say: `Logs are text files, and Python reads them line by line. with open(...) opens a file and closes it again by itself, even if something goes wrong.

To find something in a line, use in: "Failed" in line is True or False. split() cuts a line into words, so you can pick out the part you need, like the address. A dictionary is perfect for counting.`,
    code: `log = """10:01 Accepted password for mona from 192.168.1.5
10:02 Failed password for root from 203.0.113.9
10:02 Failed password for admin from 203.0.113.9
10:05 Accepted password for omar from 192.168.1.8"""

with open("auth.log", "w") as file:      # make a small log to practice
    file.write(log)

users = {}
with open("auth.log") as file:
    for line in file:
        if "Accepted" in line:
            user = line.split()[4]       # the fifth word
            users[user] = users.get(user, 0) + 1

print(users)    # {'mona': 1, 'omar': 1}`,
    tip: `Create a log file first, like the example. Use line.strip() when you print, to remove the line break at the end of each line.`,
    quiz: [
      q('Why write with open("a.txt") as file:?', ['The file is closed by itself', 'It opens the file faster', 'It protects the file with a password', 'It creates a backup'], 'Files left open can lose data or block other programs.'),
      q('"from 10.0.0.3 port 22".split()[1]\nWhat is it?', ['"10.0.0.3"', '"from"', '"port"', '"22"'], 'split() gives a list of words, and positions start at 0.'),
      q('One address has 900 failed logins in 5 minutes. What is likely?', ['Someone is guessing passwords', 'A user forgot their password once', 'The server is offline', 'The log is empty'], 'That is called a brute-force attack.'),
    ],
  },
  '2:3': {
    say: `A hash function turns any data into a short code of fixed length, a kind of fingerprint. The same input always gives the same hash, the smallest change gives a completely different one, and you can't calculate backwards.

That's how you check that a download wasn't changed. Websites should store password hashes instead of passwords, so a stolen database doesn't reveal them directly. For passwords you need slow, salted functions such as bcrypt or Argon2, because SHA-256 is so fast that attackers can try billions of guesses.`,
    code: `import hashlib

def fingerprint(data):
    return hashlib.sha256(data).hexdigest()

print(fingerprint(b"invoice: 100 EGP"))
print(fingerprint(b"invoice: 900 EGP"))   # completely different

original = fingerprint(b"my file")
downloaded = fingerprint(b"my file")
print(original == downloaded)             # True: nothing was changed`,
    tip: `Hash functions work on bytes, not text. Turn a string into bytes with .encode(): hashlib.sha256(text.encode()).hexdigest().`,
    quiz: [
      q('What is true about a hash?', ['You can\'t turn it back into the original', 'It can be decrypted with a key', 'It is longer for longer files', 'It changes every time you compute it'], 'Hashing goes one way. Encryption can be reversed with the key.'),
      q('Why is plain SHA-256 a bad choice for storing passwords?', ['It is so fast that attackers can try billions of guesses', 'It is too long', 'It can be decrypted by anyone who knows the name of the user', 'It only works on files'], 'bcrypt and Argon2 are slow on purpose.'),
      q('The hash of your download differs from the one on the website. What now?', ['Don\'t open it, download it again', 'Open it, small differences are normal', 'Rename the file', 'Hash it again until it matches'], 'One changed bit gives a different hash, so the file is not the original.'),
    ],
  },
  '2:4': {
    say: `A program can ask for web pages just like a browser. With the requests library you send a GET request with one line, then look at the answer: the status code, the headers and the text.

Security people use this to check their own sites: is HTTPS on, are the protective headers there, does an old page still exist? Send requests only to sites you own or may test, and do it slowly. Thousands of requests per second is an attack, even if you mean well.`,
    code: `import requests

response = requests.get("https://example.com", timeout=5)

print(response.status_code)              # 200
print(len(response.text), "characters")

wanted = ["Strict-Transport-Security", "Content-Security-Policy"]
for name in wanted:
    if name in response.headers:
        print("OK     ", name)
    else:
        print("MISSING", name)`,
    tip: `Headers work like a dictionary: for name, value in response.headers.items(). Run this on your own computer after pip install requests: browsers don't let code on a page read other websites.`,
    quiz: [
      q('What does timeout=5 do?', ['Gives up if there is no answer within 5 seconds', 'Waits 5 seconds before asking', 'Sends the request 5 times', 'Stops the whole program after it ran for 5 seconds'], 'Without it, your script could hang forever.'),
      q('What is in response.headers?', ['Information about the answer, such as its type', 'The biggest headlines of the page', 'The page\'s images', 'The list of all pages that this website links to'], 'Headers travel before the content.'),
      q('You want to send 10,000 requests to a site you don\'t own. Is that OK?', ['No, it can knock it offline and is illegal without permission', 'Yes, GET requests are harmless', 'Yes, as long as you send them at night when few people are online', 'Yes, if you use Python'], 'Always get permission first, and limit the speed.'),
    ],
  },
  '2:5': {
    say: `A socket is the end of a connection between two programs. Everything on the network uses them: browsers, games, chat apps.

To check if a port is open, you simply try to connect. If it works, a service is listening there. A port scanner does just that, for many ports. Scan only your own machine, or ones you have permission for: a scan looks like the start of an attack, and is treated like one.`,
    code: `import socket

# a tiny server and client on your own computer
server = socket.create_server(("127.0.0.1", 0))    # 0 = any free port
port = server.getsockname()[1]

client = socket.create_connection(("127.0.0.1", port), timeout=2)
connection, address = server.accept()

client.sendall(b"hello")
print(connection.recv(100))          # b'hello'

client.close()
connection.close()
server.close()`,
    tip: `For one port: with socket.socket() as s: s.settimeout(1), then s.connect_ex(("127.0.0.1", 80)) gives 0 when the port is open. Run it on your own computer, since browsers don't allow sockets.`,
    quiz: [
      q('What does 127.0.0.1 always mean?', ['This same computer', 'The router', 'The nearest server', 'Google'], 'It is also called localhost.'),
      q('connect_ex returned 0. What does that tell you?', ['The port is open', 'The port is closed', 'The port number is 0', 'There is no network'], '0 means "no error", so the connection worked.'),
      q('Which machine may you scan for practice?', ['Your own, or a lab made for it', 'Your university\'s server', 'Any public website', 'A friend\'s laptop, as a surprise'], 'scanme.nmap.org is also there for practice, if you go easy on it.'),
    ],
  },

  // ---------- Security foundations ----------
  '3:1': {
    say: `Security protects three things, called the CIA triad. Confidentiality: only the right people can read it. Integrity: nobody changed it secretly. Availability: it works when you need it. Every attack breaks at least one of them.

Attackers usually go step by step: collect information, find a weak spot, get in, get more rights, and hide their traces. Defenders can stop them at every step. The weakest spot is often not the technology but a person who clicks on a link.`,
    code: `Example: an online shop

What could go wrong?            Breaks            Defense
------------------------------  ----------------  --------------------------
Customer list is stolen         Confidentiality   encryption, access rights
Someone changes the prices      Integrity         permissions, logs
Too many requests, site is down Availability      rate limits, more servers
Staff fall for a fake email     all three         training, 2-step login`,
    tip: `Think about a login page: guessing passwords, a fake copy of the page, sending special characters into the form, or passwords stolen from another site. Pick three, and write one defense next to each.`,
    quiz: [
      q('Hackers block a hospital\'s files. Staff can\'t open them. What is broken first of all?', ['Availability', 'Confidentiality', 'The internet', 'Nothing'], 'The data isn\'t there when it is needed. Often it was copied too, which breaks confidentiality.'),
      q('What is usually the first step of an attack?', ['Collecting information about the target', 'Deleting the logs', 'Asking the owner for money to stop the attack', 'Changing passwords'], 'Names, email addresses, and which software is used.'),
      q('What is phishing?', ['Tricking people with a fake message', 'Guessing passwords with a program', 'Flooding a site with requests', 'Reading network packets'], 'It attacks the person, not the computer.'),
    ],
  },
  '3:2': {
    say: `Most web attacks have one cause: the site trusts what users type.

SQL injection: user text is glued into a database command. Someone types a piece of SQL instead of a name, and the command changes its meaning. The fix is parameters: the text is sent separately and can never become a command.

XSS: a user's text is put into a page without cleaning, and their script runs in other people's browsers. The fix is escaping: < is shown as a character, instead of being read as HTML.`,
    code: `import sqlite3, html
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE notes (owner TEXT, text TEXT)")
db.execute("INSERT INTO notes VALUES ('mona', 'my secret')")

typed = "x' OR '1'='1"        # not a name, but a piece of SQL

bad = f"SELECT text FROM notes WHERE owner = '{typed}'"
print(db.execute(bad).fetchall())       # [('my secret',)]  leaked!

good = "SELECT text FROM notes WHERE owner = ?"
print(db.execute(good, (typed,)).fetchall())   # []  safe

print(html.escape("<script>bad()</script>"))   # shown as text, not run`,
    tip: `The login query to fix: f"SELECT * FROM users WHERE name = '{name}' AND password = '{password}'". Say what happens if someone types ' OR '1'='1 and rewrite it with ? placeholders. (A real site would also hash the passwords.)`,
    quiz: [
      q('What is the real fix for SQL injection?', ['Parameters, so user text is never part of the command', 'Removing the word SELECT from inputs', 'A much longer password for the account of the database', 'Hiding the database name'], 'Filtering words always misses something. Parameters solve the cause.'),
      q('Where does an XSS attack run?', ['In the browsers of other visitors', 'In the database', 'On the attacker\'s own computer', 'In the router'], 'The site delivers the attacker\'s script to them.'),
      q('What should a website do with everything users type?', ['Never trust it', 'Publish it right away', 'Trust it if they are logged in', 'Only check emails'], 'Almost every web vulnerability starts with trusted input.'),
    ],
  },
  '3:3': {
    say: `Passwords are broken in simple ways: guessing common ones, trying passwords stolen from other sites, or cracking stolen hashes by hashing millions of guesses and comparing.

A salt is a random text added to each password before hashing. Then two people with the same password have different hashes, ready-made lists of hashes are useless, and every password has to be attacked separately. For users, the best protection is a long, different password for every site (use a password manager) plus a second factor.`,
    code: `import hashlib, secrets

def store(password):
    salt = secrets.token_bytes(16)
    key = hashlib.scrypt(password.encode(), salt=salt, n=2**14, r=8, p=1)
    return salt, key

def check(password, salt, key):
    new = hashlib.scrypt(password.encode(), salt=salt, n=2**14, r=8, p=1)
    return secrets.compare_digest(new, key)

salt1, key1 = store("sunshine1")
salt2, key2 = store("sunshine1")
print(key1 == key2)                      # False: same password, other salt
print(check("sunshine1", salt1, key1))   # True
print(check("sunshine2", salt1, key1))   # False`,
    tip: `Answer in words. Think about two users who both have "123456". What does an attacker see without salts? What with them? And how much work is it to crack one password, or all of them?`,
    quiz: [
      q('What is a salt?', ['Random data added to a password before hashing', 'A secret second password', 'A key that turns the hash back into the password', 'The name of a hash function'], 'It is stored next to the hash and need not be secret.'),
      q('Why is reusing a password dangerous?', ['One leaked site opens all your other accounts', 'A password gets a little weaker every time you type it', 'It is slower to type', 'Sites can see it is the same'], 'Attackers automatically try leaked passwords on other sites.'),
      q('Which is the strongest password?', ['coffee-planet-violin-79-river', 'P@ssw0rd', 'Ahmed2005', 'qwerty123!'], 'Length beats tricks. Attackers know all about replacing a with @.'),
    ],
  },
  '3:4': {
    say: `Encryption turns a message into something unreadable, and only the right key turns it back.

Symmetric encryption uses the same key for both directions. It's fast, but how do you send the key safely? Public-key encryption solves that with a pair: everyone may have the public key and lock a message with it, and only the owner's private key opens it. HTTPS uses both: public keys to agree on a secret, then fast symmetric encryption for the data.`,
    code: `# pip install cryptography
from cryptography.hazmat.primitives.asymmetric import rsa, padding
from cryptography.hazmat.primitives import hashes

private = rsa.generate_private_key(public_exponent=65537, key_size=2048)
public = private.public_key()          # give this one to everybody

oaep = padding.OAEP(mgf=padding.MGF1(hashes.SHA256()),
                    algorithm=hashes.SHA256(), label=None)

locked = public.encrypt(b"meet at 5", oaep)
print(locked[:10])                     # unreadable bytes
print(private.decrypt(locked, oaep))   # b'meet at 5'`,
    tip: `The easy way with one key: from cryptography.fernet import Fernet, then key = Fernet.generate_key() and f = Fernet(key), with f.encrypt(b"...") and f.decrypt(...). Never invent your own encryption for real use.`,
    quiz: [
      q('What is the difference between hashing and encryption?', ['Encryption can be reversed with the key', 'Hashing can be reversed with the key', 'Hashing needs the internet', 'There is no difference'], 'A hash is a one-way fingerprint. Encrypted data can be read again.'),
      q('You want to receive secret messages from strangers. What do you give them?', ['Your public key', 'Your private key', 'Your password', 'Both keys'], 'They lock with the public key, and only your private key opens it.'),
      q('What is the weak point of symmetric encryption?', ['Both sides need the same key, so it has to be shared safely', 'It is so slow that it can only be used for very short messages', 'It can\'t encrypt files', 'Anyone can read it'], 'That is why HTTPS first agrees on a key with public-key methods.'),
    ],
  },
  '3:5': {
    say: `The same skills can make you a professional or a criminal. The difference is permission. In most countries, entering a system without it is a crime, even if you break nothing and only wanted to help. In Egypt that is covered by Law 175 of 2018.

Professionals have a written agreement first: which systems (the scope), which methods, when, and who to call if something breaks. Many companies also run bug bounty programs, which allow testing within clear rules and pay for reports.`,
    code: `Before every test:

  Written permission   from someone who may give it
  Scope                exactly these systems, nothing else
  Time                 from when until when
  Limits               no damage, no real customer data
  Contact              who do I call if something breaks?

If you find something:
  Stop at the proof. Don't copy data.
  Report it privately to the owner.
  Give them time to fix it before you talk about it.`,
    tip: `Write 4 to 6 rules in your own words. Think about permission, scope, damage, other people's data, and what you do with what you find.`,
    quiz: [
      q('You notice an open admin page on a shop\'s website. What is right?', ['Don\'t go in, and report it to the owner', 'Look around, but change nothing', 'Post it online to warn people', 'Fix it yourself'], 'Going in is illegal without permission, even with good intentions.'),
      q('What is the "scope" of a test?', ['The systems you are allowed to test', 'The price', 'The number of testers', 'The list of passwords you have found'], 'Anything outside the scope is off limits.'),
      q('A friend says "sure, test my school\'s network". Is that permission?', ['No, only the owner of the network can allow it', 'Yes, it was said out loud', 'Yes, if the friend studies there', 'Yes, if you promise not to change anything there'], 'Permission has to come, in writing, from someone with the right to give it.'),
    ],
  },

  // ---------- Practice labs & CTFs ----------
  '4:1': {
    say: `You need a place where you can break things safely: a home lab. A virtual machine (VM) is a whole computer running in a window of your own. If you ruin it, you go back to an earlier state, called a snapshot, or delete it.

VirtualBox is free. Install a Linux on it: Ubuntu is friendly for learning, and Kali comes with hundreds of security tools. Keep machines that are weak on purpose away from your home network.`,
    code: `1. Check your computer: 8 GB memory or more, 40 GB free
2. Install VirtualBox from virtualbox.org
3. Download the ISO file from ubuntu.com (or kali.org)
4. Check its SHA-256 hash against the one on the website
5. New > choose the ISO
     Memory 4096 MB, 2 processors, disk 25 GB
6. Start it and follow the installer
7. Machine > Take Snapshot   ("clean install")

Network:  NAT        the VM can reach the internet
          Host-only  closed off, for practice targets`,
    tip: `The VM doesn't start? Virtualization may be switched off in your computer's BIOS (Intel VT-x or AMD-V). On a Mac with an M chip, use UTM and an ARM version of Linux.`,
    quiz: [
      q('What is a snapshot good for?', ['Going back to an earlier state of the VM', 'Taking a photo of the screen', 'Making the VM faster', 'Sharing files between the VM and your computer'], 'Take one before every risky experiment.'),
      q('Why practice in a virtual machine?', ['Mistakes don\'t harm your real computer', 'Virtual machines are illegal to attack', 'It needs less memory', 'It makes the internet faster'], 'It is separated from your real system.'),
      q('You run a practice machine full of holes. Which network setting?', ['Host-only', 'Open to the internet', 'Shared with the neighbors', 'It doesn\'t matter'], 'Otherwise real attackers could use it to get into your network.'),
    ],
  },
  '4:2': {
    say: `In a capture-the-flag challenge (CTF), someone hid a secret text, the flag, and you have to find it. It looks like picoCTF{...}, and you get points for it. It's legal, it's fun, and it teaches you more than reading.

The categories: web, cryptography, forensics (finding things in files), reverse engineering, and general skills. Start with the easiest ones. Being stuck is part of it: write down what you tried, look it up, take a break.`,
    code: `Good first steps:

  file mystery            # what kind of file is it, really?
  strings mystery         # readable text inside it
  strings mystery | grep pico

  Ends with = or == ?     probably Base64
  echo "aGVsbG8=" | base64 -d        # hello

  Letters look shifted?   maybe ROT13 (the CyberChef website helps)

  Web challenge?          look at the page source, the cookies
                          and /robots.txt

Start: picoctf.org > picoGym > sort by easy`,
    tip: `Begin with "General Skills" on picoGym. If you're stuck for more than 30 minutes, use the hints. Write down for each challenge how you solved it: you need that in the next level.`,
    quiz: [
      q('What is a flag in a CTF?', ['A secret text that proves you solved it', 'A warning from the police', 'A mistake in the code that you have to fix', 'The name of your team'], 'You submit it to get the points.'),
      q('You find "aGVsbG8gd29ybGQ=". What should you try first?', ['Decoding it as Base64', 'Deleting it', 'Hashing it', 'Using it as a password'], 'Letters, digits and an = at the end are typical for Base64.'),
      q('What does strings file.bin do?', ['Shows the readable text in a file', 'Connects two files', 'Counts how many letters a file has', 'Encrypts the file'], 'Programs and images often contain useful text.'),
    ],
  },
  '4:3': {
    say: `In real jobs, the report is the product: a problem nobody understands won't get fixed. Writing up your CTF solutions trains exactly that, and it's the best thing to show when you apply.

Explain it so that someone else could repeat it: what was given, what you noticed, what you tried (also what failed), the step that worked, and how to prevent it in real life. Only publish when the competition allows it, usually after it ends.`,
    code: `# Cookie Monster (picoCTF, web, 50 points)

## What was given
A page that says: "You are not an admin."

## What I noticed
The page sets a cookie: admin=false

## What I tried
1. Logging in as admin: no login form exists.
2. Changing the cookie to admin=true in the
   browser tools (F12 > Application > Cookies), then reload.

## Result
The page showed the flag.

## Lesson
Never trust a cookie for access rights. Check on the
server, and sign cookies so they can't be changed.`,
    tip: `Add a screenshot of the deciding step. Then read it again tomorrow: could you solve the challenge with only this text?`,
    quiz: [
      q('Why mention attempts that failed?', ['They show how you think and save others time', 'To make the text longer', 'Competitions take away points if you leave them out', 'To show it was easy'], 'Employers want to see your process, not only the flag.'),
      q('When may you publish a write-up?', ['When the rules allow it, usually after the end', 'Right after you solved it, so that others learn from it', 'Never', 'Only in private messages'], 'Publishing earlier spoils the competition.'),
      q('What makes a report useful to a company?', ['It explains how to repeat and how to fix the problem', 'It uses as many technical words as possible', 'It is at least 20 pages', 'It hides the details'], 'A problem they can\'t reproduce won\'t get fixed.'),
    ],
  },
  '4:4': {
    say: `There are few ways to prove security skills without a job. A GitHub page with your own scripts and write-ups is one of the best, and recruiters do look.

Quality beats quantity: three clear projects are better than twenty half-finished ones. Before you publish, remove everything private: passwords, keys, real names, addresses of systems you tested. And remember that Git keeps the history: deleting a file in a new commit doesn't remove it from the old ones.`,
    code: `security-portfolio/
  README.md            who you are, what is where
  writeups/
    pico-cookie-monster.md
    pico-hidden-in-plain-sight.md
  scripts/
    log-checker/       finds failed logins in a log file
      README.md        what it does, how to run it, an example
      check.py

# before every push:
git diff --staged                     # what am I about to publish?
git grep -nE "password|secret|key"    # anything private?`,
    tip: `Write in each script's README that it's only for systems you may test. Link the page on LinkedIn, together with your TryHackMe or picoCTF profile.`,
    quiz: [
      q('You published an API key by mistake and deleted it in the next commit. Is it safe?', ['No, it is still in the history, so replace the key', 'Yes, because the newest version doesn\'t contain it anymore', 'Yes, if nobody starred the project', 'Only if the project is small'], 'Bots find leaked keys within minutes. Make the old key invalid.'),
      q('What is the better portfolio?', ['Three finished projects with good explanations', 'Twenty tools copied from other people\'s repositories', 'One long list of courses', 'A private repository'], 'It shows that you understand and finish things.'),
      q('What must not be in a public write-up?', ['Real data of a system you tested', 'The steps you took', 'Screenshots of a CTF', 'The mistakes you made on the way to the solution'], 'Practice challenges are fine, real people\'s data never is.'),
    ],
  },
}

export default book
