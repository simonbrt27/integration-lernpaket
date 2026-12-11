from sympy import *
x, t = symbols('x t', positive=True)
E_ = E
ok = True
def ind(name, f, F):
    global ok
    d = simplify(diff(F, x) - f)
    good = d == 0 or simplify(expand_log(d, force=True)) == 0 or abs(N(d.subs(x, Rational(7, 5)))) < 1e-12
    if not good: ok = False
    print(('OK ' if good else 'FAIL'), name, '' if good else d)
def dfn(name, f, a, b, val):
    global ok
    v = integrate(f, (x, a, b))
    good = abs(N(v - val, 30)) < 1e-20
    if not good: ok = False
    print(('OK ' if good else 'FAIL'), name, val, '' if good else v)

# Theorie
ind('B1 x cos', x*cos(x), x*sin(x)+cos(x))
dfn('B2 x ln x 1..e', x*log(x), 1, E, (E**2+1)/4)
ind('S x^2 e^x', x**2*exp(x), exp(x)*(x**2-2*x+2))
ind('S phoenix', exp(x)*sin(x), exp(x)*(sin(x)-cos(x))/2)
ind('S ln', log(x), x*log(x)-x)
ind('S x e^2x', x*exp(2*x), exp(2*x)*(2*x-1)/4)
ind('S e^sqrt', exp(sqrt(x)), 2*exp(sqrt(x))*(sqrt(x)-1))
ind('S x^3 e^x^2', x**3*exp(x**2), exp(x**2)*(x**2-1)/2)
# Sa
ind('Sa1', x*exp(x), (x-1)*exp(x))
ind('Sa2', x*sin(x), -x*cos(x)+sin(x))
ind('Sa3', x*exp(-x), -(x+1)*exp(-x))
ind('Sa4', (2*x+3)*exp(x), (2*x+1)*exp(x))
dfn('Sa5', x*exp(x), 0, 1, 1)
dfn('Sa6', x*cos(x), 0, pi, -2)
dfn('Sa7', (x+1)*sin(x), 0, pi/2, 2)
ind('Sa8 (3x-2)cos', (3*x-2)*cos(x), (3*x-2)*sin(x)+3*cos(x))
# So
ind('So2', log(x), x*log(x)-x)
ind('So3', x*log(x), x**2/2*log(x)-x**2/4)
ind('So4', x**2*log(x), x**3/3*log(x)-x**3/9)
ind('So5', log(x)/x**2, -(log(x)+1)/x)
dfn('So6', log(x), 1, E, 1)
dfn('So7', x**2*log(x), 1, E, (2*E**3+1)/9)
ind('So8', log(x)**2, x*log(x)**2-2*x*log(x)+2*x)
ind('So sqrt x ln', sqrt(x)*log(x), Rational(2,3)*x**Rational(3,2)*log(x)-Rational(4,9)*x**Rational(3,2))
# Mo
ind('Mo1', x**2*exp(x), exp(x)*(x**2-2*x+2))
ind('Mo2', x**2*sin(x), -x**2*cos(x)+2*x*sin(x)+2*cos(x))
ind('Mo3', exp(x)*cos(x), exp(x)*(sin(x)+cos(x))/2)
ind('Mo4', sin(x)**2, (x-sin(x)*cos(x))/2)
dfn('Mo5', x**2*exp(x), 0, 1, E-2)
ind('Mo6', exp(2*x)*sin(x), exp(2*x)*(2*sin(x)-cos(x))/5)
dfn('Mo7', exp(x)*sin(x), 0, pi, (exp(pi)+1)/2)
ind('Mo8', x**3*exp(x), exp(x)*(x**3-3*x**2+6*x-6))
# Di
ind('Di1', x*exp(2*x), exp(2*x)*(2*x-1)/4)
ind('Di2', x*cos(3*x), x*sin(3*x)/3+cos(3*x)/9)
ind('Di3', log(2*x+1), (2*x+1)*log(2*x+1)/2-x)
ind('Di4', x**3*exp(x**2), exp(x**2)*(x**2-1)/2)
ind('Di5', exp(sqrt(x)), 2*exp(sqrt(x))*(sqrt(x)-1))
dfn('Di6', sin(sqrt(x)), 0, pi**2, 2*pi)
ind('Di7a', x*sqrt(x+1), Rational(2,3)*x*(x+1)**Rational(3,2)-Rational(4,15)*(x+1)**Rational(5,2))
ind('Di7b', x*sqrt(x+1), Rational(2,5)*(x+1)**Rational(5,2)-Rational(2,3)*(x+1)**Rational(3,2))
ind('Di8', sin(log(x)), x*(sin(log(x))-cos(log(x)))/2)
# Gemischt
ind('G1', 2*x*exp(x**2), exp(x**2))
ind('G2', x*exp(3*x), exp(3*x)*(x/3-Rational(1,9)))
ind('G3', log(x)/x, log(x)**2/2)
ind('G4', x*cos(x**2), sin(x**2)/2)
ind('G5', x**2*cos(x), x**2*sin(x)+2*x*cos(x)-2*sin(x))
ind('G6', sin(x)*cos(x), sin(x)**2/2)
ind('G7', x*(x-1)**5, (x-1)**7/7+(x-1)**6/6)
ind('G8', x**3*log(x), x**4/4*log(x)-x**4/16)
ind('G9', cos(x)*exp(sin(x)), exp(sin(x)))
ind('G10', x*sin(2*x), -x*cos(2*x)/2+sin(2*x)/4)
ind('G11', cos(sqrt(x)), 2*sqrt(x)*sin(sqrt(x))+2*cos(sqrt(x)))
dfn('G12', x/(x**2+1), 0, 1, log(2)/2)
dfn('G13', x*exp(-x), 0, 1, 1-2/E)
ind('G14', x/sqrt(x**2+4), sqrt(x**2+4))
# Probe-HUE
ind('P1', (3*x-1)*exp(x), (3*x-4)*exp(x))
ind('P2', x**2*exp(x**3), exp(x**3)/3)
dfn('P3', x**3*log(x), 1, E, (3*E**4+1)/16)
dfn('P4', x**2*cos(x), 0, pi/2, pi**2/4-2)
ind('P5', exp(-x)*sin(x), -exp(-x)*(sin(x)+cos(x))/2)
dfn('P6', exp(sqrt(x)), 0, 4, 2*E**2+2)
ind('P7', sin(x)*cos(x)**3, -cos(x)**4/4)
for n in range(1, 5):
    lhs = integrate(x**n*exp(x), (x, 0, 1)); rhs = E - n*integrate(x**(n-1)*exp(x), (x, 0, 1))
    print('OK ' if simplify(lhs-rhs)==0 else 'FAIL', 'P8 rekursion n=', n)
dfn('P8b', x**2*exp(x), 0, 1, E-2)
dfn('P8c', x**3*exp(x), 0, 1, 6-2*E)
print('ALLE OK' if ok else 'FEHLER')
ind('Mo1 neu', x**2*exp(-x), -(x**2+2*x+2)*exp(-x))
ind('Di3 weg2', log(2*x+1), (x+Rational(1,2))*log(2*x+1)-x)
ind('G7 partiell', x*(x-1)**5, x*(x-1)**6/6-(x-1)**7/42)
ind('G6 alt', sin(x)*cos(x), -cos(x)**2/2)
ind('So5 alt', log(x)/x**2, -log(x)/x-1/x)
print(N((E**2+1)/4), N((2*E**3+1)/9), N((E**pi+1)/2), N(log(2)/2), N(1-2/E), N((3*E**4+1)/16), N(pi**2/4-2), N(2*E**2+2))
