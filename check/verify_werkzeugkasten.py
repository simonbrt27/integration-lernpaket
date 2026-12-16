from sympy import *
x=symbols('x',positive=True); ok=True
def D(n,f,d):
    global ok; g=simplify(diff(f,x)-d)==0; ok&=g; print('OK ' if g else 'FAIL',n)
def A(n,f,F):
    global ok; d=diff(F,x)-f; g=simplify(d)==0 or all(abs(N(d.subs(x,p)))<1e-12 for p in [Rational(7,5),Rational(13,5)]); ok&=g; print('OK ' if g else 'FAIL',n)
def U(n,orig,new):
    global ok; g=simplify(orig-new)==0 or all(abs(N((orig-new).subs(x,p)))<1e-12 for p in [Rational(7,5),Rational(13,5)]); ok&=g; print('OK ' if g else 'FAIL',n,'(Umformung)')
# Tabellen
for n,f,d in [('t1',x**7,7*x**6),('t2',sqrt(x),1/(2*sqrt(x))),('t3',1/x,-1/x**2),('t4',exp(3*x+1),3*exp(3*x+1)),('t5',log(x),1/x),('t6',log(x**2+1),2*x/(x**2+1)),('t7',sin(x),cos(x)),('t8',cos(x),-sin(x)),('t9',sin(2*x+1),2*cos(2*x+1)),('t10',x**2*sin(x),2*x*sin(x)+x**2*cos(x)),('t11',sin(x)/x,(x*cos(x)-sin(x))/x**2),('t12',(x**2+1)**3,6*x*(x**2+1)**2)]: D(n,f,d)
for n,f,F in [('s1',x**4,x**5/5),('s2',1/x,log(x)),('s3',exp(x),exp(x)),('s4',exp(3*x+1),exp(3*x+1)/3),('s5',sin(3*x),-cos(3*x)/3),('s6',cos(3*x),sin(3*x)/3),('s7',(2*x+1)**4,(2*x+1)**5/10),('s8',1/(2*x+1),log(2*x+1)/2),('s9',sqrt(x),Rational(2,3)*x**Rational(3,2)),('s10',1/sqrt(x),2*sqrt(x)),('s11',x**-3,-1/(2*x**2)),('s12',log(x),x*log(x)-x),('s13',1/(2*x),log(2*x)/2)]: A(n,f,F)
# Drill Ableiten
for n,f,d in [('D1',x**5-3*x**2+7,5*x**4-6*x),('D2',sqrt(x),1/(2*sqrt(x))),('D3',x**-3,-3/x**4),('D4',exp(-2*x),-2*exp(-2*x)),('D5',log(3*x),1/x),('D6',sin(4*x),4*cos(4*x)),('D7',cos(x**2),-2*x*sin(x**2)),('D8',x*exp(x),(x+1)*exp(x)),('D9',log(x**2+1),2*x/(x**2+1)),('D10',sqrt(2*x+1),1/sqrt(2*x+1)),('D11',x**2*log(x),2*x*log(x)+x),('D12',exp(sin(x)),cos(x)*exp(sin(x)))]: D(n,f,d)
for n,f,F in [('A1',4*x**3-2*x,x**4-x**2),('A2',sqrt(x),Rational(2,3)*x**Rational(3,2)),('A3',x**-2,-1/x),('A4',3/x,3*log(x)),('A5',exp(5*x),exp(5*x)/5),('A6',sin(2*x),-cos(2*x)/2),('A7',cos(x/3),3*sin(x/3)),('A8',(4*x-1)**3,(4*x-1)**4/16),('A9',1/(2*x+1),log(2*x+1)/2),('A10',1/sqrt(x),2*sqrt(x)),('A11',exp(-x),-exp(-x)),('A12',2/(x+3)**2,-2/(x+3))]: A(n,f,F)
U('U1',x*sqrt(x),x**Rational(3,2)); A('U1',x**Rational(3,2),Rational(2,5)*x**Rational(5,2))
U('U2',(x**2+3)/x,x+3/x); A('U2',x+3/x,x**2/2+3*log(x))
U('U3',(x+1)**2,x**2+2*x+1); A('U3',x**2+2*x+1,x**3/3+x**2+x)
U('U4',1/(3*sqrt(x)),x**Rational(-1,2)/3); A('U4',x**Rational(-1,2)/3,Rational(2,3)*sqrt(x))
U('U5',(x**3-2*x)/x**2,x-2/x); A('U5',x-2/x,x**2/2-2*log(x))
U('U6',exp(x+2),E**2*exp(x)); A('U6',exp(x+2),exp(x+2))
U('U7',log(x**3),3*log(x)); A('U7',3*log(x),3*x*log(x)-3*x)
U('U8',x**2/sqrt(x),x**Rational(3,2)); A('U8',x**Rational(3,2),Rational(2,5)*x**Rational(5,2))
U('U9',exp(2*x)*exp(-x),exp(x))
U('U10',(exp(2*x)+exp(x))/exp(x),exp(x)+1); A('U10',exp(x)+1,exp(x)+x)
U('U11',4/(2*x)**2,x**-2); A('U11',x**-2,-1/x)
U('U12',sin(x)**2+cos(x)**2,1)
U('U13',(x**2-1)/(x-1),x+1); A('U13',x+1,x**2/2+x)
U('Fall ln2x',log(2*x)/2-log(x)/2,log(2)/2)
print('ALLE OK' if ok else 'FEHLER')
